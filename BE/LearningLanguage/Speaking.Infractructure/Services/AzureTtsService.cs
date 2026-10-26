using Microsoft.Extensions.Options;
using Speaking.Domain.Services;
using Speaking.Infractructure.Options;
using System.Net.Http.Headers;
using System.Security;
using System.Text;

namespace Speaking.Infractructure.Services
{
    public class AzureTtsService : ITextToSpeechService
    {
        // A complete WAV file (RIFF header included), 24 kHz 16-bit mono.
        private const string OutputFormat = "riff-24khz-16bit-mono-pcm";

        private readonly HttpClient _http;
        private readonly AzureSpeechOptions _options;

        public AzureTtsService(HttpClient http, IOptions<AzureSpeechOptions> options)
        {
            _http = http;
            _options = options.Value;
        }

        public async Task<byte[]> SynthesizeAsync(string text, string voiceName, CancellationToken ct = default)
        {
            // Azure voice names start with their locale ("ja-JP-NanamiNeural"), which SSML needs as xml:lang.
            var locale = string.Join("-", voiceName.Split('-').Take(2));
            var ssml =
                $"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='{SecurityElement.Escape(locale)}'>" +
                $"<voice name='{SecurityElement.Escape(voiceName)}'>{SecurityElement.Escape(text)}</voice>" +
                "</speak>";

            var url = $"https://{_options.Region}.tts.speech.microsoft.com/cognitiveservices/v1";
            using var request = new HttpRequestMessage(HttpMethod.Post, url)
            {
                Content = new ByteArrayContent(Encoding.UTF8.GetBytes(ssml))
            };
            request.Content.Headers.ContentType = new MediaTypeHeaderValue("application/ssml+xml");
            request.Headers.Add("Ocp-Apim-Subscription-Key", _options.Key);
            request.Headers.Add("X-Microsoft-OutputFormat", OutputFormat);
            request.Headers.UserAgent.ParseAdd("LanguageLearning");

            using var response = await _http.SendAsync(request, ct);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync(ct);
                throw new HttpRequestException($"Azure TTS failed ({(int)response.StatusCode}): {error}");
            }

            var audio = await response.Content.ReadAsByteArrayAsync(ct);
            return audio.Length == 0
                ? throw new InvalidOperationException("Azure TTS returned no audio.")
                : audio;
        }
    }
}
