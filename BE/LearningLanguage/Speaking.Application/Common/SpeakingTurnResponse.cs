namespace Speaking.Application.Common
{
    public class SpeakingTurnResponse
    {
        public int ConversationId { get; set; }
        public string? UserText { get; set; }
        public string ReplyText { get; set; } = string.Empty;
        /// <summary>Base64 WAV. Null when speech synthesis failed; the text reply is still valid.</summary>
        public string? ReplyAudioBase64 { get; set; }
        public string AudioMimeType { get; set; } = "audio/wav";
    }
}
