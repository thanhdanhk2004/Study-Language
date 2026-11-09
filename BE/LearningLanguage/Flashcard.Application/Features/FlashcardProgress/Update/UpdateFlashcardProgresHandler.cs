using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardProgress.Update
{
    public class UpdateFlashcardProgresHandler : IRequestHandler<UpdateFlashcardProgressCommand, Result>
    {
        private readonly IFlashcardProgressRepository _flashcardProgressRepository;
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public UpdateFlashcardProgresHandler(IFlashcardProgressRepository flashcardProgressRepository, IFlashcardRepository flashcardRepository, IFlashcardsetRepository flashcardsetRepository, IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardProgressRepository = flashcardProgressRepository;
            _flashcardRepository = flashcardRepository;
            _flashcardsetRepository = flashcardsetRepository;
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }
        public async Task<Result> Handle(UpdateFlashcardProgressCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardId <= 0)
                {
                    return Result.Failure(new Error("UpdateFlashcardProgressHandler.Handle", "Invalid FlashcardId"));
                }

                // Progress may only be recorded on cards the user can see (owner or shared with them).
                var flashcard = await _flashcardRepository.GetFlashcardAsync(request.FlashcardId);
                if (flashcard == null
                    || !await Common.FlashcardAccess.CanViewAsync(_flashcardsetRepository, _flashcardSetShareRepository, flashcard.FlashcardSetId, request.UserId))
                {
                    // Same message for "missing" and "no access" so card ids are not revealed.
                    return Result.Failure(new Error("UpdateFlashcardProgressHandler.Handle", "Flashcard not found"));
                }

                // A user's progress row is created the first time they learn or star the flashcard.
                var flashcardProgress = await _flashcardProgressRepository.GetFlashcardProgressAsync(request.FlashcardId, request.UserId);
                bool isNew = flashcardProgress == null;
                flashcardProgress ??= new Domain.Entities.FlashcardProgress
                {
                    FlashcardId = request.FlashcardId,
                    UserId = request.UserId
                };

                if (request.IsLearned.HasValue)
                {
                    flashcardProgress.IsLearned = request.IsLearned.Value;
                }
                if (request.IsStared.HasValue)
                {
                    flashcardProgress.IsStared = request.IsStared.Value;
                }

                bool isUpdated = isNew
                    ? await _flashcardProgressRepository.CreateFlashcardProgressAsync(flashcardProgress)
                    : await _flashcardProgressRepository.UpdateFlashcardProgressAsync(flashcardProgress);
                if (!isUpdated)
                {
                    return Result.Failure(new Error("UpdateFlashcardProgressHandler.Handle", "Failed to update flashcard progress"));
                }
                return Result.Success("Flashcard progress updated successfully");

            }
            catch (Exception ex)
            {
                return Result.Failure(new Error("UpdateFlashcardProgressHandler.Handle", ex.Message));
            }
        }
    }
}
