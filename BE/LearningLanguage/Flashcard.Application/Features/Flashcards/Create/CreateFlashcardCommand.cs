using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.Create
{
    public class CreateFlashcardCommand : IRequest<ResultBase<int>>
    {
        public string Vobcabulary { get; set; } = string.Empty;
        public string Meaning { get; set; } = string.Empty;
        public string Example { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
        public int FlashcardSetId
        {
            get; set;
        }
        public int UserId { get; set; }
    }
}
