using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetHandler : IRequestHandler<GetListFlashcardSetQuery, ResultBase<List<Flashcard.Domain.Entities.FlashcardSet>>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public GetListFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        public async Task<ResultBase<List<Domain.Entities.FlashcardSet>>> Handle(GetListFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.UserID <= 0)
                    return ResultBase<List<Domain.Entities.FlashcardSet>>.Failure(new Error("Invalid UserID"));
                var flashcardSets = await _flashcardSetRepository.GetAllFlashcardSetsAsync(request.UserID);
                return ResultBase<List<Domain.Entities.FlashcardSet>>.Success(flashcardSets);
            }
            catch(Exception ex)
            {
                return ResultBase<List<Domain.Entities.FlashcardSet>>.Failure(new Error("GetListFlashcardSetHandler.Handle", ex.Message));
            }
        }
    }
}
