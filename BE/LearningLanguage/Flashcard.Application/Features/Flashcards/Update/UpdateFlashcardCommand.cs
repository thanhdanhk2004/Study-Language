using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.Update
{
    public class UpdateFlashcardCommand : IRequest<Result>
    {
        public int FlashcardId { get; set; }
        public string Vobcabulary { get; set; } = string.Empty;
        public string Meaning { get; set; } = string.Empty;
        public string Example { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
        public string Status { get; set; }
        public int UserId { get; set; }
    }
}
