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

        public Task<Result> Handle(CreateFlashcarSetCommand request, CancellationToken cancellationToken)
        {
            var flashcardSet = new FlashcardSet(request);
        }
    }
}
