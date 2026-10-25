using MediatR;
using SharedKernel.Result;

namespace Speaking.Application.Features.EndConversation
{
    public class EndConversationCommand : IRequest<ResultBase<EndConversationResponse>>
    {
        public int UserId { get; set; }
        public int ConversationId { get; set; }
    }

    public class EndConversationResponse
    {
        public int ConversationId { get; set; }
        public int DurationSeconds { get; set; }
        public string? Summary { get; set; }
    }
}
