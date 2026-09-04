using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetHandler : IRequestHandler<GetListFlashcardSetQuery, ResultBase<List<GetListFlashcardSetResponse>>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public GetListFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        async Task<ResultBase<List<GetListFlashcardSetResponse>>> IRequestHandler<GetListFlashcardSetQuery, ResultBase<List<GetListFlashcardSetResponse>>>.Handle(GetListFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.UserID <= 0)
                    return ResultBase<List<GetListFlashcardSetResponse>>.Failure(new Error("Invalid UserID"));
                var flashcardSets = await _flashcardSetRepository.GetAllFlashcardSetsAsync(request.UserID);
                var response = flashcardSets.Select(f => new GetListFlashcardSetResponse
                {
                    FlashcardSetId = f.FlashcardSetId,
                    FlashcardSetName = f.FlashcardSetName,
                    FlashcardSetDescription = f.FlashcardSetDescription
                }).ToList();
                return ResultBase<List<GetListFlashcardSetResponse>>.Success(response);
            }
            catch (Exception ex)
            {
                return ResultBase<List<GetListFlashcardSetResponse>>.Failure(new Error("GetListFlashcardSetHandler.Handle", ex.Message));
            }
        }
    }
}
