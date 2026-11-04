using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.GetShared
{
    public class GetSharedFlashcardSetQuery : IRequest<ResultBase<GetSharedFlashcardSetResponse>>
    {
        public int UserID { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }
}
