using Microsoft.Extensions.Options;
using Speaking.Domain.Enums;
using Speaking.Domain.Services;
using Speaking.Infractructure.Options;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

namespace Speaking.Infractructure.Services
{
    public class GeminiChatService : IAiChatService
    {
        private readonly HttpClient _http;
        private readonly GeminiOptions _options;

        public GeminiChatService(HttpClient http, IOptions<GeminiOptions> options)
        {
            _http = http;
            _options = options.Value;
        }

        public async Task<string> GenerateReplyAsync(string systemPrompt, IReadOnlyList<ChatTurn> history, CancellationToken ct = default, int maxOutputTokens = 150)
        {
            var contents = new JsonArray();
            foreach (var turn in history.Where(t => t.Role != MessageRole.System))
            {
                contents.Add(new JsonObject
                {
                    ["role"] = turn.Role == MessageRole.User ? "user" : "model",
                    ["parts"] = new JsonArray(new JsonObject { ["text"] = turn.Content })
                });
            }

            var body = new JsonObject
            {
                ["systemInstruction"] = new JsonObject
                {
                    ["parts"] = new JsonArray(new JsonObject { ["text"] = systemPrompt })
                },
                ["contents"] = contents,
                // Caps runaway long replies, which otherwise also slow down the TTS step that reads them aloud.
                ["generationConfig"] = new JsonObject
                {
                    ["maxOutputTokens"] = maxOutputTokens
                }
            };

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_options.ChatModel}:generateContent";
            using var request = new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(body) };
            request.Headers.Add("x-goog-api-key", _options.ApiKey);

            using var response = await _http.SendAsync(request, ct);
            var json = await response.Content.ReadAsStringAsync(ct);
            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException($"Gemini chat failed ({(int)response.StatusCode}): {json}");

            var text = JsonNode.Parse(json)?["candidates"]?[0]?["content"]?["parts"]?[0]?["text"]?.GetValue<string>();
            return string.IsNullOrWhiteSpace(text)
                ? throw new InvalidOperationException($"Gemini chat returned no text: {json}")
                : text.Trim();
        }
    }
}
