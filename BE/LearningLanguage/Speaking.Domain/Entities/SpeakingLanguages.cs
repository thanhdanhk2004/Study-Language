namespace Speaking.Domain.Entities
{
    public class SpeakingLanguages
    {
        /// <summary>BCP-47 locale, e.g. "ja-JP". The part before '-' is the language code sent to speech-to-text.</summary>
        public string Code { get; set; }
        /// <summary>English name used inside AI prompts, e.g. "Japanese".</summary>
        public string Name { get; set; }
        /// <summary>Name shown in the UI, e.g. "Tiếng Nhật".</summary>
        public string DisplayName { get; set; }
        public int DisplayOrder { get; set; }
        public ICollection<CharacterVoices> CharacterVoices { get; set; } = new List<CharacterVoices>();
    }
}
