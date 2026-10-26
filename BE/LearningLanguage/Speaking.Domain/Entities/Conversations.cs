using Speaking.Domain.Enums;

namespace Speaking.Domain.Entities
{
    public class Conversations
    {
        public int Id { get; set; }
        public string? Topic { get; set; }
        public string? Summary { get; set; }
        public int DurationSeconds { get; set; }
        public ConversationStatus Status { get; set; } = ConversationStatus.Active;
        public int CharacterId { get; set; }
        public Characters Characters { get; set; }
        public string LanguageCode { get; set; }
        public SpeakingLanguages SpeakingLanguages { get; set; }
        public int UserId { get; set; }
        public DateTime StartAt { get; set; }
        public DateTime? EndAt { get; set; }
        public List<Messages> Messages { get; set; } = new();
    }
}
