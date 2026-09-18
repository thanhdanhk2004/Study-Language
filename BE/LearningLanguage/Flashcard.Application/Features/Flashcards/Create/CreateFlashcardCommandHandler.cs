using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using Flashcard.Domain.Entities;
using System.Threading;

namespace Flashcard.Application.Features.Flashcards.Create
{
    public class CreateFlashcardCommandHandler : IRequestHandler<CreateFlashcardCommand, Result>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly IFlashcardProgressRepository _flashcardProgressRepository;
        public CreateFlashcardCommandHandler(IFlashcardRepository flashcardRepository, IFlashcardProgressRepository flashcardProgressRepository)
        {
            _flashcardRepository = flashcardRepository;
            _flashcardProgressRepository = flashcardProgressRepository;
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
            Flashcard.Domain.Entities.FlashcardProgress flashcardProgress = new Flashcard.Domain.Entities.FlashcardProgress
            {
                FlashcardId = flashcard.FlashcardId,
                IsLearned = false,
                IsStared = false
            };
            bool progressResult = await _flashcardProgressRepository.CreateFlashcardProgressAsync(flashcardProgress);
            if (progressResult == false)
                return Result.Failure(new Error("Failed to create flashcard progress"));
            return Result.Success("Flashcard created successfully");
        }
    }
}
