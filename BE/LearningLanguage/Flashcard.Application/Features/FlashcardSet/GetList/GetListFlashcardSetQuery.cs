using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetQuery : IRequest<ResultBase<GetListFlashcardSetResponse>>
    {
        public int UserID { get; set; }
        public int Page { get; set; } = 0;
        public int PageSize { get; set; } = 10;
    }
}
