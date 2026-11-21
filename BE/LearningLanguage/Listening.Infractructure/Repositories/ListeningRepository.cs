using LanguageLearning.Persistence.Persistence;
using Listening.Domain.Enitites;
using Listening.Domain.IRepositories;
using Listening.Domain.Models;
using Microsoft.EntityFrameworkCore;

namespace Listening.Infractructure.Repositories
{
    public class ListeningRepository : IListeningRepository
    {
        private readonly AppDbContext _context;

        public ListeningRepository(AppDbContext context)
        {
            _context = context;
        }

        // Lấy 1 bài kèm các câu (theo thứ tự) và các lỗ của từng câu. Dùng cho trang làm bài, và để kiểm tra
        // quyền sở hữu trước khi sửa. Trả về null nếu không có bài.
        public Task<ListeningExercise?> GetByIdAsync(int exerciseId, CancellationToken cancellationToken = default)
            => _context.ListeningExercises
                .Include(e => e.ListeningSentences.OrderBy(s => s.OrderNo))
                .ThenInclude(s => s.ListeningBlanks.OrderBy(b => b.WordIndex))
                .FirstOrDefaultAsync(e => e.ExerciseId == exerciseId, cancellationToken);

        // Tìm bài ĐÃ CÓ cùng file (cùng FileHash) của BẤT KỲ người dùng nào, lấy bài mới nhất.
        public Task<ListeningExercise?> GetByFileHashAsync(string fileHash, CancellationToken cancellationToken = default)
            => _context.ListeningExercises
                .Where(e => e.FileHash == fileHash)
                .OrderByDescending(e => e.CreatedAt)
                .FirstOrDefaultAsync(cancellationToken);

        // Danh sách bài của một người dùng (mới nhất trước) kèm thống kê lần làm gần nhất. Chỉ chiếu cột cần dùng,
        // không Include câu/lỗ nên nhẹ.
        public Task<List<ExerciseSummary>> GetByUserAsync(int userId, int take, CancellationToken ct = default)
            => _context.ListeningExercises
                .Where(e => e.UserId == userId)
                .OrderByDescending(e => e.CreatedAt)
                .Take(take)
                .Select(e => new ExerciseSummary
                {
                    ExerciseId = e.ExerciseId,
                    Title = e.Title,
                    LanguageCode = e.LanguageCode,
                    DurationSeconds = e.DurationSeconds,
                    BlankRatio = e.BlankRatio,
                    CreatedAt = e.CreatedAt,
                    SentenceCount = e.ListeningSentences.Count,
                    AttemptCount = e.ListeningAttempts.Count(a => a.UserId == userId),
                    LastScore = e.ListeningAttempts
                        .Where(a => a.UserId == userId)
                        .OrderByDescending(a => a.AttemptedFinishAt)
                        .Select(a => (int?)a.Score)
                        .FirstOrDefault(),
                    LastTotalBlanks = e.ListeningAttempts
                        .Where(a => a.UserId == userId)
                        .OrderByDescending(a => a.AttemptedFinishAt)
                        .Select(a => (int?)a.TotalBlanks)
                        .FirstOrDefault()
                })
                .ToListAsync(ct);

        // Add() gắn cả đồ thị (bài -> câu -> lỗ) là trạng thái Added nên 1 lần SaveChanges ghi tất cả.
        // Lưu ý: các câu/lỗ truyền vào phải là object MỚI (Id = 0), đừng dùng lại object đọc từ bài khác.
        public async Task<int> CreateAsync(ListeningExercise exercise, CancellationToken cancellationToken = default)
        {
            _context.ListeningExercises.Add(exercise);
            await _context.SaveChangesAsync(cancellationToken);
            return exercise.ExerciseId;
        }

        // Ghi đè tiêu đề, chữ của từng câu và toàn bộ lỗ của các câu đó
        public async Task ReplaceContentAsync(int exerciseId, string title, IReadOnlyList<SentenceUpdate> sentences, CancellationToken ct = default)
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(ct);

            // DbContext mặc định NoTracking, nên phải bật AsTracking() để sửa thuộc tính rồi SaveChanges được.
            var exercise = await _context.ListeningExercises
                .AsTracking()
                .Include(e => e.ListeningSentences)
                .FirstOrDefaultAsync(e => e.ExerciseId == exerciseId, ct)
                ?? throw new KeyNotFoundException($"Listening exercise {exerciseId} was not found.");

            exercise.Title = title;

            // Kiểm tra từng câu có thật sự thuộc bài này không, rồi cập nhật chữ.
            foreach (var update in sentences)
            {
                var sentence = exercise.ListeningSentences.FirstOrDefault(s => s.SentenceId == update.SentenceID)
                    ?? throw new InvalidOperationException(
                        $"Sentence {update.SentenceID} does not belong to exercise {exerciseId}.");
                sentence.Text = update.Text;
            }

            // Xoá hết lỗ cũ TRƯỚC khi thêm lỗ mới. Không gộp chung vào 1 lần SaveChanges được vì bảng có
            // unique index (SentenceId, WordIndex): EF có thể chạy INSERT trước DELETE và bị trùng khoá.
            var sentenceIds = sentences.Select(s => s.SentenceID).ToList();
            await _context.ListeningBlanks
                .Where(b => sentenceIds.Contains(b.SentenceId))
                .ExecuteDeleteAsync(ct);

            foreach (var update in sentences)
            {
                foreach (var blank in update.Blanks)
                {
                    _context.ListeningBlanks.Add(new ListeningBlank
                    {
                        SentenceId = update.SentenceID,
                        WordIndex = blank.WordIndex,
                        Answer = blank.Answer
                    });
                }
            }

            await _context.SaveChangesAsync(ct);
            await transaction.CommitAsync(ct);
        }

        // Số file người dùng đã phân tích trong ngày hôm nay (theo giờ UTC). Chưa có dòng nào thì là 0.
        public Task<int> GetFileCountTodayAsync(int userId, CancellationToken ct = default)
        {
            var today = DateTime.UtcNow.Date;
            return _context.ListeningUsages
                .Where(u => u.UserId == userId && u.Date == today)
                .Select(u => u.TotalFile)
                .FirstOrDefaultAsync(ct);
        }

        // Tăng quota hôm nay thêm 1. Thử UPDATE nguyên tử trước (TotalFile = TotalFile + 1);
        // nếu chưa có dòng nào của hôm nay (0 dòng bị ảnh hưởng) thì INSERT dòng mới.
        public async Task AddUsageAsync(int userId, CancellationToken ct = default)
        {
            var today = DateTime.UtcNow.Date;

            var updated = await _context.ListeningUsages
                .Where(u => u.UserId == userId && u.Date == today)
                .ExecuteUpdateAsync(s => s.SetProperty(u => u.TotalFile, u => u.TotalFile + 1), ct);
            if (updated > 0) return;

            _context.ListeningUsages.Add(new ListeningUsage
            {
                UserId = userId,
                Date = today,
                TotalFile = 1
            });
            await _context.SaveChangesAsync(ct);
        }

        // AttemptedFinishAt để mặc định thì DB tự điền SYSUTCDATETIME() (đã cấu hình HasDefaultValueSql).
        public async Task AddAttemptAsync(ListeningAttempt attempt, CancellationToken ct = default)
        {
            _context.ListeningAttempts.Add(attempt);
            await _context.SaveChangesAsync(ct);
        }
    }
}
