using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Create
{
    public class CreateFlashcardCommandHandler : IRequestHandler<CreateFlashcardCommand, Result>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        public CreateFlashcardCommandHandler(IFlashcardRepository flashcardRepository)
        {
            _flashcardRepository = flashcardRepository;
        }
        public async Task<Result> Handle(CreateFlashcardCommand request, CancellationToken cancellationToken)
        {
            if(request == null) 
                return Result.Failure(new Error("Request is null"));

            Domain.Entities.Flashcard flashcard = new Domain.Entities.Flashcard
            {
                Vobcabulary = request.Vobcabulary,
                Mean = request.Meaning,
                Example = request.Example,
                Transcription = request.Transcription,
                Image = request.Image,
                FlashcardSetId = request.FlashcardSetId
            };
            bool result = await _flashcardRepository.CreateFlashcardAsync(flashcard);
            if(result == false)
                return Result.Failure(new Error("Failed to create flashcard"));

            return Result.Success("Flashcard created successfully");
        }
    }
}
