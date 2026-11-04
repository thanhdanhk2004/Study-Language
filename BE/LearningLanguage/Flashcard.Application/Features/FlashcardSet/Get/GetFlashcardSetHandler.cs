using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.Get
{
    public class GetFlashcardSetHandler : IRequestHandler<GetFlashcardSetQuery, ResultBase<GetFlashcardSetResponse>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public GetFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        public async Task<ResultBase<GetFlashcardSetResponse>> Handle(GetFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardSetId <= 0)
                    return ResultBase<GetFlashcardSetResponse>.Failure(new Error("Invalid FlashcardSetId"));
                var flashcardSet = await _flashcardSetRepository.GetFlashcardSetAsync(request.FlashcardSetId, request.UserId);
                if (flashcardSet == null)
                    return ResultBase<GetFlashcardSetResponse>.Failure(new Error("FlashcardSet not found"));
                var response = new GetFlashcardSetResponse
                {
                    FlashcardSetId = flashcardSet.FlashcardSetId,
                    FlashcardSetName = flashcardSet.FlashcardSetName,
                    FlashcardSetDescription = flashcardSet.FlashcardSetDescription,
                    FlashcardStatus = flashcardSet.StatusFlashcard == 0 ? "Draft" : "Published",
                    LanguageId = flashcardSet.LanguageID
                };
                return ResultBase<GetFlashcardSetResponse>.Success(response);
            }
            catch (Exception ex)
            {
                return ResultBase<GetFlashcardSetResponse>.Failure(new Error("FlashcardSetQueryHandler.Handle", ex.Message));
            }
        }
    }
}
