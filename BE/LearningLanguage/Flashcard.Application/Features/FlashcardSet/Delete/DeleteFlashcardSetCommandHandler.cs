using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Security.Cryptography.X509Certificates;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.Delete
{
    public class DeleteFlashcardSetCommandHandler : IRequestHandler<DeleteFlashcardSetCommand, Result>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public DeleteFlashcardSetCommandHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }
        public async Task<Result> Handle(DeleteFlashcardSetCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardSetId <= 0)
                    return Result.Failure(new Error("Invalid FlashcardSetId"));

                // Only the owner may delete a set; shared users (even Admin) may not.
                if (!await Common.FlashcardAccess.IsOwnerAsync(_flashcardSetRepository, request.FlashcardSetId, request.UserId))
                    return Result.Failure(new Error("DeleteFlashcardSetCommandHandler.Handle", "Flashcard set not found or you do not have permission to delete it"));

                await _flashcardSetRepository.DeleteFlashcardSetAsync(request.FlashcardSetId);
                return Result.Success();
            }
            catch (Exception ex)
            {
                return Result.Failure(new Error("DeleteFlashcardSetCommandHandler.Handle", ex.Message));
            }
        }
    }
}
