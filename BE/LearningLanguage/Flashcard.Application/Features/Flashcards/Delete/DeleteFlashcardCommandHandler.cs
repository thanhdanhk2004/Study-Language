using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Delete
{
    public class DeleteFlashcardCommandHandler : IRequestHandler<DeleteFlashcardCommand, Result>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public DeleteFlashcardCommandHandler(IFlashcardRepository flashcardRepository, IFlashcardsetRepository flashcardsetRepository, IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardRepository = flashcardRepository;
            _flashcardsetRepository = flashcardsetRepository;
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }
        public async Task<Result> Handle(DeleteFlashcardCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if(request.FlashcardId <= 0)
                {
                    return Result.Failure(new Error("DeleteFlashcardCommandHandler", "Invalid FlashcardId"));
                }
                var flashcard = await _flashcardRepository.GetFlashcardAsync(request.FlashcardId);
                if (flashcard == null)
                {
                    return Result.Failure(new Error("DeleteFlashcardCommandHandler", "Flashcard not found"));
                }
                if (!await Common.FlashcardAccess.CanEditAsync(_flashcardsetRepository, _flashcardSetShareRepository, flashcard.FlashcardSetId, request.UserId))
                {
                    return Result.Failure(new Error("DeleteFlashcardCommandHandler", "You do not have permission to delete this flashcard"));
                }
                bool result = await _flashcardRepository.DeleteFlashcardAsync(request.FlashcardId);
                if(!result)
                {
                    return Result.Failure(new Error("DeleteFlashcardCommandHandler", "Failed to delete flashcard"));
                }
                return Result.Success();
            }
            catch(Exception ex)
            {
                return Result.Failure(new Error("DeleteFlashcardCommandHandler", ex.Message));
            }
        }
    }
}
