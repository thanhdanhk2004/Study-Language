namespace Listening.Infractructure.Options
{
    // Đọc từ section "Groq" trong cấu hình (cùng section với module Speaking, nhưng class riêng để
    // hai module không phụ thuộc vào nhau). ApiKey đặt bằng user-secrets hoặc biến môi trường, không commit.
    public class GroqTranscriptionOptions
    {
        public string ApiKey { get; set; } = "";
        public string SttModel { get; set; } = "whisper-large-v3";
    }
}
