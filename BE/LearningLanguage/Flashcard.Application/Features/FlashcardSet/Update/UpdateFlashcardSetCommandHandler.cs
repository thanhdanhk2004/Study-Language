using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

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
                var flashcardSet = await _flashcardSetRepository.GetFlashcardSetAsync(request.FlashcardSetId);
                if (flashcardSet == null)
                    return Result.Failure(new Error("FlashcardSet not found"));
                flashcardSet.FlashcardSetName = request.Name;
                flashcardSet.FlashcardSetDescription = request.Description;
                flashcardSet.UpdatedDate = DateTime.UtcNow;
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
