using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;

namespace Writing.Infratructure.Repository
{
    public class WritingRepository : IWritingRepositories
    {
        private readonly AppDbContext _context;
        public WritingRepository(AppDbContext context)
        {
            _context = context;
        }

        private async Task<int> RandomLevelAsync(int level)
        {
            if (level <= 0)
                return -1;

            var writingId = await _context.Writings
                .AsNoTracking()
                .Where(w => w.LevelId == level)
                .OrderBy(w => Guid.NewGuid())     // EF dịch thành ORDER BY NEWID()
                .Select(w => w.WritingId)
                .FirstOrDefaultAsync();

            return writingId == 0 ? -1 : writingId;

        }

        public async Task<SentenceResponse> GetSentence(int level, string Language)
        {
            if (string.IsNullOrWhiteSpace(Language) || level <= 0)
                return null;

            int writingID = await this.RandomLevelAsync(level);
            var query = _context.Writings
                .AsNoTracking()
                .Where(w => w.WritingId == writingID);

            // Chọn cột theo ngôn ngữ; nhận cả mã ("vi", "vi-VN") lẫn tên ("Vietnamese")
            IQueryable<string> sentenceQuery = Language.Trim().ToLowerInvariant() switch
            {
                "vi" or "vi-vn" or "vietnamese" => query.Select(w => w.VietNamese),
                "en" or "en-us" or "english" => query.Select(w => w.English),
                "ja" or "ja-jp" or "japanese" => query.Select(w => w.Japanese),
                "zh" or "zh-cn" or "chinese" => query.Select(w => w.Chinese),
                _ => null
            };

            if (sentenceQuery == null)
                return null;

            var sentence = await sentenceQuery.FirstOrDefaultAsync();
            if (sentence == null)
                return null;

            return new SentenceResponse
            {
                WritingId = writingID,
                Sentence = sentence
            };
        }
    }
}
