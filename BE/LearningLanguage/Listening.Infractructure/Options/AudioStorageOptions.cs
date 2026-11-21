namespace Listening.Infractructure.Options
{
    // Nơi lưu file audio trên đĩa và đường dẫn URL mà static files phục vụ file đó.
    public class AudioStorageOptions
    {
        public string RootPath { get; set; } = "";
        public string RequestPath { get; set; } = "/listening-audio";
    }
}
