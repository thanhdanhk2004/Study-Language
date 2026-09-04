using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.Get
{
    public class GetFlashcardSetHandler : IRequestHandler<GetFlashcardSetQuery, ResultBase<GetFlashcardSetResponse>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public GetFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        public async Task<ResultBase<GetFlashcardSetResponse>> Handle(GetFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardSetId <= 0)
                    return ResultBase<GetFlashcardSetResponse>.Failure(new Error("Invalid FlashcardSetId"));
                var flashcardSet = await _flashcardSetRepository.GetFlashcardSetAsync(request.FlashcardSetId);
                var response = new GetFlashcardSetResponse
                {
                    FlashcardSetId = flashcardSet.FlashcardSetId,
                    FlashcardSetName = flashcardSet.FlashcardSetName,
                    FlashcardSetDescription = flashcardSet.FlashcardSetDescription
                };
                return ResultBase<GetFlashcardSetResponse>.Success(response);
            }
            catch(Exception ex)
            {
                return ResultBase<GetFlashcardSetResponse>.Failure(new Error("FlashcardSetQueryHandler.Handle", ex.Message));
            }
        }
    }
}
