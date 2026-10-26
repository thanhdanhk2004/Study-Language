using MediatR;
using SharedKernel.Result;

namespace Speaking.Application.Features.GetConversation
{
    public class GetConversationQuery : IRequest<ResultBase<GetConversationResponse>>
    {
        public int UserId { get; set; }
        public int ConversationId { get; set; }
    }

    public class GetConversationResponse
    {
        public int Id { get; set; }
        public int CharacterId { get; set; }
        public string LanguageCode { get; set; } = string.Empty;
        public string? Topic { get; set; }
        public string? Summary { get; set; }
        public string Status { get; set; } = string.Empty;
        public int DurationSeconds { get; set; }
        public DateTime StartAt { get; set; }
        public DateTime? EndAt { get; set; }
        public List<MessageDto> Messages { get; set; } = new();
    }

    public class MessageDto
    {
        public int Id { get; set; }
        public string Role { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
