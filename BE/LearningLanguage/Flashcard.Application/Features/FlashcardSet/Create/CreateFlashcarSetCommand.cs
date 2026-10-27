using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.Create
{
    public class CreateFlashcarSetCommand : IRequest<ResultBase<int>>
    {
        public int UserID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Language { get; set; }
       
    }
}
