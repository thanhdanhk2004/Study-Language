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

                var flashcardProgress = await _flashcardProgressRepository.GetFlashcardProgressByFlashcardIdAsync(request.FlashcardId);
                if (flashcardProgress == null)
                {
                    return Result.Failure(new Error("UpdateFlashcardProgressHandler.Handle", "Flashcard progress not found"));
                }

                if (request.IsLearned.HasValue)
                {
                    flashcardProgress.IsLearned = request.IsLearned.Value;
                }
                if (request.IsStared.HasValue)
                {
                    flashcardProgress.IsStared = request.IsStared.Value;
                }

                bool isUpdated = await _flashcardProgressRepository.UpdateFlashcardProgressAsync(flashcardProgress);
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
