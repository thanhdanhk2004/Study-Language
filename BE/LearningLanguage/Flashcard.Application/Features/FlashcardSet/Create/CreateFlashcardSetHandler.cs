using Flashcard.Domain.Entities;
using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using Flashcard.Domain.Entities;


namespace Flashcard.Application.Features.FlashcardSet.Create
{
    public class CreateFlashcardSetHandler : IRequestHandler<CreateFlashcarSetCommand, Result>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public CreateFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        public async Task<Result> Handle(CreateFlashcarSetCommand request, CancellationToken cancellationToken)
        {
            var flashcardSet = new Flashcard.Domain.Entities.FlashcardSet
            {
                FlashcardSetName = request.Name,
                FlashcardSetDescription = request.Description,
                LanguageID = request.Language,
                UserId = request.UserId,
            };
            var result = await _flashcardSetRepository.CreateFlashcardSetAsync(flashcardSet);
            return result
                    ? Result.Success()
                    : Result.Failure(new Error("Failed to create flashcard set."));
        }
    }
}
