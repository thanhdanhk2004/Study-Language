using Microsoft.Extensions.Options;
using Speaking.Domain.Services;
using Speaking.Infractructure.Options;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json.Nodes;

namespace Speaking.Infractructure.Services
{
    public class GeminiTtsService : ITextToSpeechService
    {
        // Gemini TTS returns raw 16-bit PCM, mono, 24 kHz.
        private const int SampleRate = 24000;
        private const short Channels = 1;
        private const short BitsPerSample = 16;

        private readonly HttpClient _http;
        private readonly GeminiOptions _options;

        public GeminiTtsService(HttpClient http, IOptions<GeminiOptions> options)
        {
            _http = http;
            _options = options.Value;
        }

        public async Task<byte[]> SynthesizeAsync(string text, string voiceName, CancellationToken ct = default)
        {
            var body = new JsonObject
            {
                ["contents"] = new JsonArray(new JsonObject
                {
                    ["parts"] = new JsonArray(new JsonObject { ["text"] = text })
                }),
                ["generationConfig"] = new JsonObject
                {
                    ["responseModalities"] = new JsonArray("AUDIO"),
                    ["speechConfig"] = new JsonObject
                    {
                        ["voiceConfig"] = new JsonObject
                        {
                            ["prebuiltVoiceConfig"] = new JsonObject { ["voiceName"] = voiceName }
                        }
                    }
                }
            };

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_options.TtsModel}:generateContent";
            using var request = new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(body) };
            request.Headers.Add("x-goog-api-key", _options.ApiKey);

            using var response = await _http.SendAsync(request, ct);
            var json = await response.Content.ReadAsStringAsync(ct);
            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException($"Gemini TTS failed ({(int)response.StatusCode}): {json}");

            var base64 = JsonNode.Parse(json)?["candidates"]?[0]?["content"]?["parts"]?[0]?["inlineData"]?["data"]?.GetValue<string>();
            if (string.IsNullOrEmpty(base64))
                throw new InvalidOperationException($"Gemini TTS returned no audio: {json}");

            return ToWav(ExtractPcm(Convert.FromBase64String(base64)));
        }

        // Some Gemini TTS responses are already a WAV file (RIFF header + data chunk + trailing metadata chunk).
        // Wrapping those bytes again would play the header as a click and the trailing chunk as a loud burst.
        private static byte[] ExtractPcm(byte[] audio)
        {
            if (audio.Length < 12 || audio[0] != 'R' || audio[1] != 'I' || audio[2] != 'F' || audio[3] != 'F')
                return audio;

            var offset = 12;
            while (offset + 8 <= audio.Length)
            {
                var size = BitConverter.ToUInt32(audio, offset + 4);
                var bodyStart = offset + 8;
                var isData = audio[offset] == 'd' && audio[offset + 1] == 'a' && audio[offset + 2] == 't' && audio[offset + 3] == 'a';
                if (isData)
                {
                    var available = audio.Length - bodyStart;
                    var length = size == 0 || size > available ? available : (int)size;
                    return audio.AsSpan(bodyStart, length - length % 2).ToArray();
                }
                offset = bodyStart + (int)Math.Min(size + (size & 1), int.MaxValue - bodyStart);
            }
            return audio;
        }

        private static byte[] ToWav(byte[] pcm)
        {
            using var ms = new MemoryStream();
            using var w = new BinaryWriter(ms, Encoding.ASCII, leaveOpen: true);
            int byteRate = SampleRate * Channels * BitsPerSample / 8;
            w.Write(Encoding.ASCII.GetBytes("RIFF"));
            w.Write(36 + pcm.Length);
            w.Write(Encoding.ASCII.GetBytes("WAVE"));
            w.Write(Encoding.ASCII.GetBytes("fmt "));
            w.Write(16);
            w.Write((short)1);
            w.Write(Channels);
            w.Write(SampleRate);
            w.Write(byteRate);
            w.Write((short)(Channels * BitsPerSample / 8));
            w.Write(BitsPerSample);
            w.Write(Encoding.ASCII.GetBytes("data"));
            w.Write(pcm.Length);
            w.Write(pcm);
            w.Flush();
            return ms.ToArray();
        }
    }
}
