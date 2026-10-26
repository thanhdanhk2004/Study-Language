using Microsoft.Extensions.Logging;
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
        private readonly ILogger<GeminiChatService> _logger;

        public GeminiChatService(HttpClient http, IOptions<GeminiOptions> options, ILogger<GeminiChatService> logger)
        {
            _http = http;
            _options = options.Value;
            _logger = logger;
        }

        public async Task<string> GenerateReplyAsync(string systemPrompt, IReadOnlyList<ChatTurn> history, CancellationToken ct = default, int maxOutputTokens = 4096)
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
                // Thinking tokens count against this cap, so keep it generous; the prompt keeps replies short.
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

            var root = JsonNode.Parse(json);
            var candidate = root?["candidates"]?[0];
            var text = candidate?["content"]?["parts"]?[0]?["text"]?.GetValue<string>();
            if (candidate?["finishReason"]?.GetValue<string>() == "MAX_TOKENS")
                _logger.LogWarning("Gemini reply cut off at {Max} tokens (thinking used: {Thoughts}).",
                    maxOutputTokens, root?["usageMetadata"]?["thoughtsTokenCount"]?.ToString());
            return string.IsNullOrWhiteSpace(text)
                ? throw new InvalidOperationException($"Gemini chat returned no text: {json}")
                : text.Trim();
        }
    }
}
