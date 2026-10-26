namespace Speaking.Domain.Entities
{
    /// <summary>The TTS voice a character uses when speaking a given language.</summary>
    public class CharacterVoices
    {
        public int CharacterId { get; set; }
        public Characters Characters { get; set; }
        public string LanguageCode { get; set; }
        public SpeakingLanguages SpeakingLanguages { get; set; }
        /// <summary>Azure neural voice name, e.g. "ja-JP-NanamiNeural". Its first two segments are the voice locale.</summary>
        public string VoiceName { get; set; }
    }
}
