using Microsoft.Extensions.Options;
using Speaking.Domain.Services;
using Speaking.Infractructure.Options;
using System.Net.Http.Headers;
using System.Text.Json.Nodes;

namespace Speaking.Infractructure.Services
{
    public class GroqSpeechToTextService : ISpeechToTextService
    {
        private readonly HttpClient _http;
        private readonly GroqOptions _options;

        public GroqSpeechToTextService(HttpClient http, IOptions<GroqOptions> options)
        {
            _http = http;
            _options = options.Value;
        }

        public async Task<string> TranscribeAsync(Stream audio, string fileName, string languageCode, CancellationToken ct = default)
        {
            using var form = new MultipartFormDataContent();
            form.Add(new StreamContent(audio), "file", fileName);
            form.Add(new StringContent(_options.SttModel), "model");
            form.Add(new StringContent(languageCode.Split('-')[0]), "language");
            form.Add(new StringContent("json"), "response_format");

            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/audio/transcriptions")
            {
                Content = form
            };
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ApiKey);

            using var response = await _http.SendAsync(request, ct);
            var json = await response.Content.ReadAsStringAsync(ct);
            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException($"Groq STT failed ({(int)response.StatusCode}): {json}");

            return JsonNode.Parse(json)?["text"]?.GetValue<string>()?.Trim() ?? string.Empty;
        }
    }
}
