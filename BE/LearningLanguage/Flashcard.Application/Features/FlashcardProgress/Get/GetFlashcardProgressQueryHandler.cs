using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardProgress.Get
{
    public class GetFlashcardProgressQueryHandler : IRequestHandler<GetFlashcardProgressQuery, ResultBase<GetFlashcardProgressQueryResponse>>
    {
        private readonly IFlashcardProgressRepository _flashcardProgressRepository;
        public GetFlashcardProgressQueryHandler(IFlashcardProgressRepository flashcardProgressRepository)
        {
            _flashcardProgressRepository = flashcardProgressRepository;
        }
        public async Task<ResultBase<GetFlashcardProgressQueryResponse>> Handle(GetFlashcardProgressQuery request, CancellationToken cancellationToken)
        {
            try
            {
                Dictionary<string, int> infors = await _flashcardProgressRepository.GetInfoFlashcardProgressAsync(request.FlashcardSetId, request.UserId);
                GetFlashcardProgressQueryResponse result = new GetFlashcardProgressQueryResponse
                {
                    TotalFlashcards = infors["TotalFlashcards"],
                    TotalLearnedFlashcards = infors["TotalLearnedFlashcards"],
                    TotalUnlearnedFlashcards = infors["TotalUnlearnedFlashcards"],
                    TotalStartedFlashcards = infors["TotalStartedFlashcards"]
                };
                return ResultBase<GetFlashcardProgressQueryResponse>.Success(result);
            }
            catch(Exception ex)
            {
                return ResultBase<GetFlashcardProgressQueryResponse>.Failure(new Error(ex.Message));
            }
        }
    }
}
