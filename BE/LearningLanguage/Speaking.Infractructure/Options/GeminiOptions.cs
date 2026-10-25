namespace Speaking.Infractructure.Options
{
    public class GeminiOptions
    {
        public string ApiKey { get; set; } = "";
        public string ChatModel { get; set; } = "gemini-3.5-flash";
        public string TtsModel { get; set; } = "gemini-3.8-flash-tts";
    }
}
