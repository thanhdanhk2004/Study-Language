using MediatR;
using SharedKernel.Result;
using Speaking.Domain.IRepositories;

namespace Speaking.Application.Features.GetConversation
{
    public class GetConversationQueryHandler : IRequestHandler<GetConversationQuery, ResultBase<GetConversationResponse>>
    {
        private readonly IConversationRepository _conversationRepository;
        public GetConversationQueryHandler(IConversationRepository conversationRepository)
        {
            _conversationRepository = conversationRepository;
        }

        public async Task<ResultBase<GetConversationResponse>> Handle(GetConversationQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var conversation = await _conversationRepository.GetByIdAsync(request.ConversationId, cancellationToken);
                if (conversation == null || conversation.UserId != request.UserId)
                    return ResultBase<GetConversationResponse>.Failure(new Error("Conversation not found."));

                var messages = await _conversationRepository.GetMessagesAsync(conversation.Id, null, cancellationToken);
                return ResultBase<GetConversationResponse>.Success(new GetConversationResponse
                {
                    Id = conversation.Id,
                    CharacterId = conversation.CharacterId,
                    LanguageCode = conversation.LanguageCode,
                    Topic = conversation.Topic,
                    Summary = conversation.Summary,
                    Status = conversation.Status.ToString(),
                    DurationSeconds = conversation.DurationSeconds,
                    StartAt = conversation.StartAt,
                    EndAt = conversation.EndAt,
                    Messages = messages.Select(m => new MessageDto
                    {
                        Id = m.Id,
                        Role = m.Role.ToString(),
                        Content = m.Content,
                        CreatedAt = m.CreatedAt
                    }).ToList()
                });
            }
            catch (Exception ex)
            {
                return ResultBase<GetConversationResponse>.Failure(new Error("GetConversationQueryHandler.Handle", ex.Message));
            }
        }
    }
}
