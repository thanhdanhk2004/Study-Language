using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.Delete
{
    public class DeleteFlashcardCommand:IRequest<Result>
    {
        public int FlashcardId
        {
            get; set;
        }
        public int UserId { get; set; }
    }
}
