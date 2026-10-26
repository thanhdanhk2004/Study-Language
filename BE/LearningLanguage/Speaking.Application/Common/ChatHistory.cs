using Speaking.Domain.Entities;
using Speaking.Domain.Enums;
using Speaking.Domain.Services;

namespace Speaking.Application.Common
{
    public static class ChatHistory
    {
        public const int MaxMessages = 20;
        private const string OpeningPrompt = "(The conversation starts now. Greet me first and ask an opening question.)";
        private const string BrevityInstruction = " Keep every reply short and natural for spoken conversation: 1 to 3 sentences, no long explanations.";

        public static string BuildSystemPrompt(Characters character, SpeakingLanguages language, string? topic)
        {
            var prompt = character.SystemPrompt + BrevityInstruction +
                         $" The learner is practicing {language.Name}: always reply only in {language.Name}," +
                         " even when the learner uses another language.";
            if (!string.IsNullOrWhiteSpace(topic))
                prompt += $" Topic for this conversation: {topic}.";
            return prompt;
        }

        /// <summary>
        /// Maps stored messages to chat turns. Gemini expects the conversation to begin with a user turn,
        /// so a hidden opening prompt is prepended when the first stored message is from the assistant.
        /// </summary>
        public static List<ChatTurn> ToTurns(IEnumerable<Messages> messages)
        {
            var turns = messages.Select(m => new ChatTurn(m.Role, m.Content)).ToList();
            if (turns.Count == 0 || turns[0].Role != MessageRole.User)
                turns.Insert(0, new ChatTurn(MessageRole.User, OpeningPrompt));
            return turns;
        }
    }
}
