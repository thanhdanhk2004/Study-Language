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
        public DeleteFlashcardCommandHandler(IFlashcardRepository flashcardRepository)
        {
            _flashcardRepository = flashcardRepository;
        }
        public async Task<Result> Handle(DeleteFlashcardCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if(request.FlashcardId <= 0)
                {
                    return Result.Failure(new Error("DeleteFlashcardCommandHandler", "Invalid FlashcardId"));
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
