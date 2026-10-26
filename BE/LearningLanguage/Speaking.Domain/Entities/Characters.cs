namespace Speaking.Domain.Entities
{
    public class Characters
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        /// <summary>Language-neutral persona; the practice language is added at runtime.</summary>
        public string SystemPrompt { get; set; }
        public string Avatar { get; set; }
        public ICollection<CharacterVoices> Voices { get; set; } = new List<CharacterVoices>();
        public ICollection<Conversations> Conversations { get; set; } = new List<Conversations>();
    }
}
