using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.Update
{
    public class UpdateFlashcardSetCommand : IRequest<Result>
    {
        public int FlashcardSetId { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Status { get; set; }
        public int UserId { get; set; }
    }
}
