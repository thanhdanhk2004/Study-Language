using MediatR;
using SharedKernel.Result;
using Speaking.Application.Common;

namespace Speaking.Application.Features.SendUserTurn
{
    public class SendUserTurnCommand : IRequest<ResultBase<SpeakingTurnResponse>>
    {
        public int UserId { get; set; }
        public int ConversationId { get; set; }
        /// <summary>Typed input, used when no audio is sent (handy for testing without a microphone).</summary>
        public string? Text { get; set; }
        public Stream? Audio { get; set; }
        public string? AudioFileName { get; set; }
        /// <summary>Overrides the character's default TTS voice for this turn, when set.</summary>
        public string? VoiceId { get; set; }
    }
}
