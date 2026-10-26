namespace Speaking.Application.Common
{
    public static class VoiceSelector
    {
        /// <summary>
        /// Uses the requested voice only when it belongs to the conversation language (e.g. "en-GB-RyanNeural" for "en-US"),
        /// so a voice from another language never reads the reply; otherwise falls back to the character's voice.
        /// </summary>
        public static string Resolve(string? requestedVoice, string characterVoice, string languageCode)
        {
            var languagePrefix = languageCode.Split('-')[0] + "-";
            return !string.IsNullOrWhiteSpace(requestedVoice) && requestedVoice.StartsWith(languagePrefix, StringComparison.OrdinalIgnoreCase)
                ? requestedVoice
                : characterVoice;
        }
    }
}
