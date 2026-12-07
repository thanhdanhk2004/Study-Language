using LanguageLearning.Persistence.Persistence;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Entities;
using Writing.Domain.IRepositories;
using Writing.Domain.Model;

namespace Writing.Infratructure.Repository
{
    public class WritingPragraphRepository : IWritingPragraphRepository
    {
        private readonly AppDbContext _context;
        public WritingPragraphRepository(AppDbContext context)
        {
            _context = context;
        }
        public Task AddSubmission(WritingSubmission submission, CancellationToken ct)
        {
            _context.WritingSubmissions.Add(submission);
            return _context.SaveChangesAsync(ct);
        }

        public async Task<WritingTopic> GetRandomTopic(int userId, int level, string language, CancellationToken token)
        {
            var all = _context.WritingTopics.Where(w => w.LevelId == level);
            // "Chưa viết" tính riêng theo từng ngôn ngữ luyện
            var fresh = all.Where(w => !w.WritingSubmissions.Any(s => s.UserId == userId && s.Language == language));

            return await fresh.OrderBy(f => Guid.NewGuid()).FirstOrDefaultAsync(token) ??
                await all.OrderBy(f => Guid.NewGuid()).FirstOrDefaultAsync(token);

        }

        public async Task<WritingSubmission?> GetSubmissionDetail(int submissionId, int userId, CancellationToken ct)
        {
            return await _context.WritingSubmissions.Include(w => w.WritingTopic).Where(w => w.SubmissionId == submissionId && w.UserId == userId).FirstOrDefaultAsync(ct);
        }

        public async Task<List<ParagraphItemHistory>> GetSubmissionHistory(int userId, int take, CancellationToken ct)
        {
            if(take <= 0)
                take = 10;
            return await _context.WritingSubmissions.Where(w => w.UserId == userId)
                .OrderByDescending(w => w.SubmissionDate)
                .Take(take)
                .Select(w => new ParagraphItemHistory(w.SubmissionId, w.WritingTopic.TopicVietNamese, w.WritingTopic.TopicEnglish, w.WritingTopic.LevelId, w.Language, w.Score, w.SubmissionDate))
                .ToListAsync(ct);
        }

        public async Task<WritingTopic?> GetTopic(int topicId, CancellationToken ct)
        {
            return await _context.WritingTopics.Where(w => w.TopicId == topicId).FirstOrDefaultAsync(ct);
        }

        public async Task<int> GetUsedCount(int userId, DateOnly date, CancellationToken ct)
        {
            return await _context.WritingParagrapUsages.Where(w => w.UserId == userId && w.Date == date)
                .Select(w => w.Count).FirstOrDefaultAsync(ct);
        }

        public Task Refund(int userId, DateOnly date)
        {
            return _context.WritingParagrapUsages
                .Where(x => x.UserId == userId && x.Date == date && x.Count > 0)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Count, x => x.Count - 1));
        }

        public async Task<bool> TryReserve(int userId, DateOnly date, int limit, CancellationToken ct)
        {
            if(await Increase(userId, date, limit, ct))
                return true;

            var existing = await _context.WritingParagrapUsages.Where(w => w.UserId == userId && w.Date == date).AnyAsync();
            if (existing)
                return false;

            var entry = _context.WritingParagrapUsages.Add(new WritingParagrapUsage { UserId = userId, Date = date, Count = 1 });
            try
            {
                await _context.SaveChangesAsync(ct);
                return true;
            }
            catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
            {
                // Request khác vừa tạo dòng hôm nay
                entry.State = EntityState.Detached;
                return await Increase(userId, date, limit, ct);
            }
        }

        private async Task<bool>  Increase(int UserID, DateOnly time, int limit, CancellationToken ct)
        {
            return await _context.WritingParagrapUsages.Where(w => w.UserId == UserID && w.Date == time && w.Count < limit)
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.Count, p => p.Count + 1), ct) == 1;
        }

    }
}
