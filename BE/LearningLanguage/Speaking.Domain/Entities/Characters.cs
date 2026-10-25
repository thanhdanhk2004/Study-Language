namespace Speaking.Domain.Entities
{
    public class Characters
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string VoiceId { get; set; }
        public string LanguageCode { get; set; }
        public string Description { get; set; }
        public string SystemPrompt { get; set; }
        public string Avatar { get; set; }
        public ICollection<Conversations> Conversations { get; set; } = new List<Conversations>();
    }
}
