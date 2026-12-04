namespace Writing.Infratructure.Options
{
    /// <summary>Đọc từ section "Gemini" trong cấu hình, dùng chung API key với Speaking.</summary>
    public class WritingAiOptions
    {
        public string ApiKey { get; set; } = "";
        public string ChatModel { get; set; } = "gemini-3.5-flash";
    }
}
