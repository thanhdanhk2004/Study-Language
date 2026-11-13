using Listening.Domain.IRepositories;
using Listening.Domain.Models;
using Listening.Infractructure.Options;
using Microsoft.Extensions.Options;
using System.Net.Http.Headers;
using System.Text.Json.Nodes;

namespace Listening.Infractructure.Services
{
    // Gọi Whisper trên Groq để chuyển audio thành các đoạn chữ kèm mốc thời gian.
    public class GroqTranscriptionService : ITranscriptionService
    {
        private const string Endpoint = "https://api.groq.com/openai/v1/audio/transcriptions";

        private readonly HttpClient _http;
        private readonly GroqTranscriptionOptions _options;

        public GroqTranscriptionService(HttpClient http, IOptions<GroqTranscriptionOptions> options)
        {
            _http = http;
            _options = options.Value;
        }

        // Lưu ý: StreamContent sẽ ĐÓNG stream `audio` khi gọi xong. Nếu cần dùng lại file (băm hash, lưu file)
        // thì mỗi nơi phải mở một stream riêng (IFormFile.OpenReadStream() gọi được nhiều lần).
        // Stream cũng phải đang ở vị trí 0 khi truyền vào.
        public async Task<TranscriptResult> TranscriptAsync(
            Stream audio, string fileName, string languageCode, CancellationToken cancellationToken = default)
        {
            using var form = new MultipartFormDataContent();
            form.Add(new StreamContent(audio), "file", fileName);
            form.Add(new StringContent(_options.SttModel), "model");
            // "en-US" -> "en": Whisper chỉ nhận mã ngôn ngữ 2 chữ cái.
            form.Add(new StringContent(languageCode.Split('-')[0]), "language");
            // verbose_json + segment mới trả về mốc start/end của từng đoạn (json thường chỉ có text).
            form.Add(new StringContent("verbose_json"), "response_format");
            form.Add(new StringContent("segment"), "timestamp_granularities[]");

            using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint) { Content = form };
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ApiKey);

            using var response = await _http.SendAsync(request, cancellationToken);
            var json = await response.Content.ReadAsStringAsync(cancellationToken);
            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException($"Groq STT failed ({(int)response.StatusCode}): {json}", null, response.StatusCode);

            return Parse(json);
        }

        private static TranscriptResult Parse(string json)
        {
            var root = JsonNode.Parse(json);
            var segments = new List<TranscriptSegment>();

            if (root?["segments"] is JsonArray items)
            {
                foreach (var item in items)
                {
                    if (item is null) continue;
                    var text = item["text"]?.GetValue<string>()?.Trim();
                    if (string.IsNullOrWhiteSpace(text)) continue;

                    segments.Add(new TranscriptSegment(
                        text,
                        item["start"]?.GetValue<double>() ?? 0,
                        item["end"]?.GetValue<double>() ?? 0));
                }
            }

            // Không có segment nhưng vẫn có chữ (audio rất ngắn): coi cả đoạn là một câu.
            if (segments.Count == 0)
            {
                var whole = root?["text"]?.GetValue<string>()?.Trim();
                if (!string.IsNullOrEmpty(whole))
                    segments.Add(new TranscriptSegment(whole, 0, root?["duration"]?.GetValue<double>() ?? 0));
            }

            return new TranscriptResult(segments);
        }
    }
}
