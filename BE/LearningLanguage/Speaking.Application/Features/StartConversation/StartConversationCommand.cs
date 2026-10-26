using MediatR;
using SharedKernel.Result;
using Speaking.Application.Common;

namespace Speaking.Application.Features.StartConversation
{
    public class StartConversationCommand : IRequest<ResultBase<SpeakingTurnResponse>>
    {
        public int UserId { get; set; }
        public int CharacterId { get; set; }
        /// <summary>Practice language, e.g. "ja-JP". Must be one of the speaking languages.</summary>
        public string LanguageCode { get; set; } = string.Empty;
        public string? Topic { get; set; }
        /// <summary>Overrides the character's default TTS voice for this conversation, when set.</summary>
        public string? VoiceId { get; set; }
    }
}
