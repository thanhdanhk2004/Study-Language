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
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public GetFlashcardProgressQueryHandler(IFlashcardProgressRepository flashcardProgressRepository, IFlashcardsetRepository flashcardsetRepository, IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardProgressRepository = flashcardProgressRepository;
            _flashcardsetRepository = flashcardsetRepository;
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }
        public async Task<ResultBase<GetFlashcardProgressQueryResponse>> Handle(GetFlashcardProgressQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (!await Common.FlashcardAccess.CanViewAsync(_flashcardsetRepository, _flashcardSetShareRepository, request.FlashcardSetId, request.UserId))
                {
                    return ResultBase<GetFlashcardProgressQueryResponse>.Failure(new Error("Flashcard set not found"));
                }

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
