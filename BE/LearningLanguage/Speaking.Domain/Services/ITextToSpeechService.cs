namespace Speaking.Domain.Services
{
    public interface ITextToSpeechService
    {
        /// <summary>Returns a complete WAV file.</summary>
        Task<byte[]> SynthesizeAsync(string text, string voiceName, CancellationToken ct = default);
    }
}
