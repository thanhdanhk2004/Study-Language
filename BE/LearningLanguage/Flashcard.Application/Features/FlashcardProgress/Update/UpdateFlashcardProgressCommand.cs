using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardProgress.Update
{
    public class UpdateFlashcardProgressCommand : IRequest<Result>
    {
        public int FlashcardId { get; set; }
        public int UserId { get; set; }
        public bool? IsLearned { get; set; }
        public bool? IsStared { get; set; }
    }
}
