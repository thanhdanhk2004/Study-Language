using MediatR;
using SharedKernel.Result;
using Speaking.Application.Common;

namespace Speaking.Application.Features.StartConversation
{
    public class StartConversationCommand : IRequest<ResultBase<SpeakingTurnResponse>>
    {
        public int UserId { get; set; }
        public int CharacterId { get; set; }
        public string? Topic { get; set; }
        /// <summary>Overrides the character's default TTS voice for this conversation, when set.</summary>
        public string? VoiceId { get; set; }
    }
}
