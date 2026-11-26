using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetHandler : IRequestHandler<GetListFlashcardSetQuery, ResultBase<GetListFlashcardSetResponse>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public GetListFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        async Task<ResultBase<GetListFlashcardSetResponse>> IRequestHandler<GetListFlashcardSetQuery, ResultBase<GetListFlashcardSetResponse>>.Handle(GetListFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.UserID <= 0)
                    return ResultBase<GetListFlashcardSetResponse>.Failure(new Error("Invalid UserID"));
                GetListFlashcardSetResponse result = new GetListFlashcardSetResponse();
                var flashcardSets = await _flashcardSetRepository.GetListFlashcardSetsAsync(request.UserID, request.Page, request.PageSize);
                var totalFlashcards = await _flashcardSetRepository.getCountFlashcardSetsUser(request.UserID);

                if (totalFlashcards > 0)
                {
                    result.TotalFlashcards = totalFlashcards;
                    // One GROUP BY query for the whole page instead of one count per set.
                    var counts = await _flashcardSetRepository.CountFlashcardsBySetAsync(
                        flashcardSets.Select(f => f.FlashcardSetId).ToList());
                    result.FlashcardSets = flashcardSets.Select(f => new GetListDTO
                    {
                        FlashcardSetId = f.FlashcardSetId,
                        FlashcardSetName = f.FlashcardSetName,
                        FlashcardSetDescription = f.FlashcardSetDescription,
                        FlashcardSetStatus = f.StatusFlashcard == 0 ? "Draft" : "Published",
                        CardsCount = counts.GetValueOrDefault(f.FlashcardSetId)
                    }).ToList();
                }

                return ResultBase<GetListFlashcardSetResponse>.Success(result);
            }
            catch (Exception ex)
            {
                return ResultBase<GetListFlashcardSetResponse>.Failure(new Error("GetListFlashcardSetHandler.Handle", ex.Message));
            }
        }
    }
}
