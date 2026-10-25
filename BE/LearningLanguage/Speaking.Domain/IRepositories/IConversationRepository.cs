using Speaking.Domain.Entities;

namespace Speaking.Domain.IRepositories
{
    public interface IConversationRepository
    {
        Task<int> CreateAsync(Conversations conversation, CancellationToken ct = default);
        Task<Conversations?> GetByIdAsync(int conversationId, CancellationToken ct = default);
        Task UpdateAsync(Conversations conversation, CancellationToken ct = default);
        Task<(List<Conversations> Items, int Total)> GetListByUserAsync(int userId, int page, int pageSize, CancellationToken ct = default);

        Task<int> AddMessageAsync(Messages message, CancellationToken ct = default);

        /// <summary>Messages in chronological order. When take is set, returns the latest N.</summary>
        Task<List<Messages>> GetMessagesAsync(int conversationId, int? take = null, CancellationToken ct = default);
    }
}
