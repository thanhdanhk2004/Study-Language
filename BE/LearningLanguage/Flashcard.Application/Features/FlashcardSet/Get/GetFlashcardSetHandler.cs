using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.Get
{
    public class GetFlashcardSetHandler : IRequestHandler<GetFlashcardSetQuery, ResultBase<Flashcard.Domain.Entities.FlashcardSet>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public GetFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        public async Task<ResultBase<Domain.Entities.FlashcardSet>> Handle(GetFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardSetId <= 0)
                    return ResultBase<Domain.Entities.FlashcardSet>.Failure(new Error("Invalid FlashcardSetId"));
                var flashcardSet = await _flashcardSetRepository.GetFlashcardSetAsync(request.FlashcardSetId);
                return ResultBase<Domain.Entities.FlashcardSet>.Success(flashcardSet);
            }
            catch(Exception ex)
            {
                return ResultBase<Domain.Entities.FlashcardSet>.Failure(new Error("FlashcardSetQueryHandler.Handle", ex.Message));
            }
        }
    }
}
