using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.Update
{
    public class UpdateFlashcardSetCommandHandler : IRequestHandler<UpdateFlashcardSetCommand, Result>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public UpdateFlashcardSetCommandHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }
        public async Task<Result> Handle(UpdateFlashcardSetCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardSetId <= 0)
                    return Result.Failure(new Error("Invalid FlashcardSetId"));
                var flashcardSet = await _flashcardSetRepository.GetFlashcardSetAsync(request.FlashcardSetId, request.UserId);
                if (flashcardSet == null)
                    return Result.Failure(new Error("FlashcardSet not found"));
                flashcardSet.UpdatedDate = DateTime.UtcNow;

                flashcardSet.FlashcardSetName = request.Name != null ? request.Name : flashcardSet.FlashcardSetName;
                flashcardSet.FlashcardSetDescription = request.Description != null ? request.Description : flashcardSet.FlashcardSetDescription;
                flashcardSet.StatusFlashcard = request.Status == "published" ? Domain.Enums.StatusFlashcard.Published : Domain.Enums.StatusFlashcard.Draft;
                await _flashcardSetRepository.UpdateFlashcardSetAsync(flashcardSet);
                return Result.Success();
            }
            catch (Exception ex)
            {
                return Result.Failure(new Error("UpdateFlashcardSetCommandHandler.Handle", ex.Message));
            }
        }
    }
}
