namespace Speaking.Infractructure.Options
{
    public class GroqOptions
    {
        public string ApiKey { get; set; } = "";
        public string SttModel { get; set; } = "whisper-large-v3";
    }
}
