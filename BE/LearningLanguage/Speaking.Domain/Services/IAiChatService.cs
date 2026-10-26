using Speaking.Domain.Enums;

namespace Speaking.Domain.Services
{
    public record ChatTurn(MessageRole Role, string Content);

    public interface IAiChatService
    {
        Task<string> GenerateReplyAsync(string systemPrompt, IReadOnlyList<ChatTurn> history, CancellationToken ct = default, int maxOutputTokens = 4096);
    }
}
