using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using Speaking.Domain.Entities;
using Speaking.Domain.IRepositories;

namespace Speaking.Infractructure.Repositories
{
    public class ConversationRepository : IConversationRepository
    {
        private readonly AppDbContext _context;
        public ConversationRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<int> CreateAsync(Conversations conversation, CancellationToken ct = default)
        {
            _context.Conversations.Add(conversation);
            await _context.SaveChangesAsync(ct);
            return conversation.Id;
        }

        public Task<Conversations?> GetByIdAsync(int conversationId, CancellationToken ct = default)
            => _context.Conversations.FirstOrDefaultAsync(c => c.Id == conversationId, ct);

        public async Task UpdateAsync(Conversations conversation, CancellationToken ct = default)
        {
            // DbContext uses NoTracking by default, so the entity must be attached explicitly.
            _context.Conversations.Update(conversation);
            await _context.SaveChangesAsync(ct);
        }

        public async Task<(List<Conversations> Items, int Total)> GetListByUserAsync(int userId, int page, int pageSize, CancellationToken ct = default)
        {
            var query = _context.Conversations.Where(c => c.UserId == userId);
            var total = await query.CountAsync(ct);
            var items = await query
                .OrderByDescending(c => c.StartAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(ct);
            return (items, total);
        }

        public async Task<int> AddMessageAsync(Messages message, CancellationToken ct = default)
        {
            _context.Messages.Add(message);
            await _context.SaveChangesAsync(ct);
            return message.Id;
        }

        public async Task<List<Messages>> GetMessagesAsync(int conversationId, int? take = null, CancellationToken ct = default)
        {
            var query = _context.Messages.Where(m => m.ConversationId == conversationId);
            if (take is null)
                return await query.OrderBy(m => m.CreatedAt).ThenBy(m => m.Id).ToListAsync(ct);

            var latest = await query
                .OrderByDescending(m => m.CreatedAt).ThenByDescending(m => m.Id)
                .Take(take.Value)
                .ToListAsync(ct);
            latest.Reverse();
            return latest;
        }
    }
}
