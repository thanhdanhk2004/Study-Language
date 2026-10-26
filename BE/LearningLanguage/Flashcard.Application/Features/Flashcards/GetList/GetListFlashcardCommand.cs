using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.GetList
{
    public class GetListFlashcardCommand:IRequest<ResultBase<List<GetListResponseCommand>>>
    {
        public int flashcardSetId
        {
            get; set;
        }
        public int UserId { get; set; }
    }
}
