using MediatR;
using SharedKernel.Result;
using Speaking.Domain.IRepositories;

namespace Speaking.Application.Features.GetConversations
{
    public class GetConversationsQueryHandler : IRequestHandler<GetConversationsQuery, ResultBase<GetConversationsResponse>>
    {
        private readonly IConversationRepository _conversationRepository;
        public GetConversationsQueryHandler(IConversationRepository conversationRepository)
        {
            _conversationRepository = conversationRepository;
        }

        public async Task<ResultBase<GetConversationsResponse>> Handle(GetConversationsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var page = Math.Max(1, request.Page);
                var pageSize = Math.Clamp(request.PageSize, 1, 50);
                var (items, total) = await _conversationRepository.GetListByUserAsync(request.UserId, page, pageSize, cancellationToken);
                return ResultBase<GetConversationsResponse>.Success(new GetConversationsResponse
                {
                    Total = total,
                    Items = items.Select(c => new ConversationItemDto
                    {
                        Id = c.Id,
                        CharacterId = c.CharacterId,
                        LanguageCode = c.LanguageCode,
                        Topic = c.Topic,
                        Summary = c.Summary,
                        Status = c.Status.ToString(),
                        DurationSeconds = c.DurationSeconds,
                        StartAt = c.StartAt,
                        EndAt = c.EndAt
                    }).ToList()
                });
            }
            catch (Exception ex)
            {
                return ResultBase<GetConversationsResponse>.Failure(new Error("GetConversationsQueryHandler.Handle", ex.Message));
            }
        }
    }
}
