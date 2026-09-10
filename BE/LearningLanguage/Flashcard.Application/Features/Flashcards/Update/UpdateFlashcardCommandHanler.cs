using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Update
{
    public class UpdateFlashcardCommandHandler:IRequestHandler<UpdateFlashcardCommand, Result>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        public UpdateFlashcardCommandHandler(IFlashcardRepository flashcardRepository)
        {
            _flashcardRepository = flashcardRepository;
        }

        public async Task<Result> Handle(UpdateFlashcardCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if(request == null)
                {
                    return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", "Request is null")));
                }
                var flashcard = await _flashcardRepository.GetFlashcardAsync(request.FlashcardId);
                
                flashcard.Vobcabulary = request.Vobcabulary;
                flashcard.Mean = request.Meaning;
                flashcard.Example = request.Example;
                flashcard.Transcription = request.Transcription;
                flashcard.Image = request.Image;
                flashcard.UpdatedDate = DateTime.Now;

                bool result = await _flashcardRepository.UpdateFlashcardAsync(flashcard);

                if(!result)
                {
                    return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", "Update flashcard failed")));
                }
                return (Result.Success("Update flashcard successfully"));
            }
            catch(Exception ex)
            {
                return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", ex.Message)));
            }
        }
    }
}
