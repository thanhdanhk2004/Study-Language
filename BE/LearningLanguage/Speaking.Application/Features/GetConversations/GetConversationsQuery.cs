using MediatR;
using SharedKernel.Result;

namespace Speaking.Application.Features.GetConversations
{
    public class GetConversationsQuery : IRequest<ResultBase<GetConversationsResponse>>
    {
        public int UserId { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetConversationsResponse
    {
        public List<ConversationItemDto> Items { get; set; } = new();
        public int Total { get; set; }
    }

    public class ConversationItemDto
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
    }
}
