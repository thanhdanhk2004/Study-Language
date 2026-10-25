namespace Speaking.Domain.Services
{
    public interface ISpeechToTextService
    {
        Task<string> TranscribeAsync(Stream audio, string fileName, string languageCode, CancellationToken ct = default);
    }
}
