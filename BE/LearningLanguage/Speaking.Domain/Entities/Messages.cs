using Speaking.Domain.Enums;

namespace Speaking.Domain.Entities
{
    public class Messages
    {
        public int Id { get; set; }
        public string Content { get; set; }
        public MessageRole Role { get; set; }
        public string? AudioUrl { get; set; }
        public DateTime CreatedAt { get; set; }
        public int ConversationId { get; set; }
        public Conversations Conversations { get; set; }
    }
}
