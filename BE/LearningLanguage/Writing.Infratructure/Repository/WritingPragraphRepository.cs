using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using Writing.Domain.Entities;
using Writing.Domain.IRepositories;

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
            throw new NotImplementedException();
        }

        public async Task<WritingTopic> GetRandomTopic(int userId, int level, string language, CancellationToken token)
        {
            var all = _context.WritingTopics.Where(w => w.LevelId == level);
            var fresh = all.Where(w => !w.WritingSubmissions.Any(s => s.UserId == userId));

            return await fresh.OrderBy(f => Guid.NewGuid()).FirstOrDefaultAsync(token) ??
                await all.OrderBy(f => Guid.NewGuid()).FirstOrDefaultAsync(token);

        }

        public async Task<WritingTopic?> GetTopic(int topicId, CancellationToken ct)
        {
            return await _context.WritingTopics.Where(w => w.TopicId == topicId).FirstOrDefaultAsync(ct);
        }

        public async Task<int> GetUsedCount(int userId, DateOnly date, CancellationToken ct)
        {
            return await _context.WritingParagrapUsages.Where(w => w.UserId == userId && w.Date == date).Select(w => w.Count).FirstOrDefaultAsync(ct);
        }

        public Task Refund(int userId, DateOnly date)
        {
            throw new NotImplementedException();
        }

        public Task<bool> TryReserve(int userId, DateOnly date, int limit, CancellationToken ct)
        {
            throw new NotImplementedException();
        }
    }
}
