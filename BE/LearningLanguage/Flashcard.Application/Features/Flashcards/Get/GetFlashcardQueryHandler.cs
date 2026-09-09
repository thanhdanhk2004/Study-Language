using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Get
{
    public class GetFlashcardQueryHandler : IRequestHandler<GetFlashcardQuery, ResultBase<GetFlashcardResponse>>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        public GetFlashcardQueryHandler(IFlashcardRepository flashcardRepository)
        {
            _flashcardRepository = flashcardRepository;
        }
        public async Task<ResultBase<GetFlashcardResponse>> Handle(GetFlashcardQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.FlashcardId <= 0)
                {
                    return ResultBase<GetFlashcardResponse>.Failure(new Error("GetFlashcardQueryHandler.Handle", "Invalid FlashcardId"));
                }
                var flashcard = await _flashcardRepository.GetFlashcardAsync(request.FlashcardId);
                if (flashcard == null)
                {
                    return ResultBase<GetFlashcardResponse>.Failure(new Error("GetFlashcardQueryHandler.Handle", "Flashcard not found"));
                }
                var response = new GetFlashcardResponse
                {
                    FlashcardId = flashcard.FlashcardId,
                    Vobcabulary = flashcard.Vobcabulary,
                    Meaning = flashcard.Mean,
                    Example = flashcard.Example,
                    Image = flashcard.Image
                };
                return ResultBase<GetFlashcardResponse>.Success(response);
            }
            catch (Exception ex)
            {
                return ResultBase<GetFlashcardResponse>.Failure(new Error("GetFlashcardQueryHandler.Handle", ex.Message));
            }
        }
    }
}
