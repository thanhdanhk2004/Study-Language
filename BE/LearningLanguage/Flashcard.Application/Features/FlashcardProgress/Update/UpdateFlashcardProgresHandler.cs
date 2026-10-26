using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardProgress.Update
{
    public class UpdateFlashcardProgresHandler : IRequestHandler<UpdateFlashcardProgressCommand, Result>
    {
        private readonly IFlashcardProgressRepository _flashcardProgressRepository;
        public UpdateFlashcardProgresHandler(IFlashcardProgressRepository flashcardProgressRepository)
        {
            _flashcardProgressRepository = flashcardProgressRepository;
        }
        public async Task<Result> Handle(UpdateFlashcardProgressCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardId <= 0)
                {
                    return Result.Failure(new Error("UpdateFlashcardProgressHandler.Handle", "Invalid FlashcardId"));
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
