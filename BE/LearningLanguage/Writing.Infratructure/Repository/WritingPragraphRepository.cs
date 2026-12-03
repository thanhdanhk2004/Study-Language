using LanguageLearning.Persistence.Persistence;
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

        public Task<WritingTopic> GetRandomTopic(int userId, int level, string language, CancellationToken token)
        {
            throw new NotImplementedException();
        }

        public Task<WritingTopic?> GetTopic(int topicId, CancellationToken ct)
        {
            throw new NotImplementedException();
        }

        public Task<int> GetUsedCount(int userId, DateOnly date, CancellationToken ct)
        {
            throw new NotImplementedException();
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
