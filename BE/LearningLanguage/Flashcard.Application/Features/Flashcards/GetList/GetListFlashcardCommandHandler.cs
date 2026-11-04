using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.GetList
{
    public class GetListFlashcardCommandHandler : IRequestHandler<GetListFlashcardCommand, ResultBase<List<GetListResponseCommand>>>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public GetListFlashcardCommandHandler(IFlashcardRepository flashcardRepository, IFlashcardsetRepository flashcardsetRepository, IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardRepository = flashcardRepository;
            _flashcardsetRepository = flashcardsetRepository;
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }
        public async Task<ResultBase<List<GetListResponseCommand>>> Handle(GetListFlashcardCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if(request == null)
                {
                    return ResultBase<List<GetListResponseCommand>>.Failure(new Error("Request is null"));
                }

                var flashcardSet = await _flashcardsetRepository.GetFlashcardSetAsync(request.flashcardSetId, request.UserId); 
                var flashcardSetShare = await _flashcardSetShareRepository.GetFlashcardSetShareAsync(request.flashcardSetId, request.UserId);
                if (flashcardSet == null && flashcardSetShare == null)
                {
                    return ResultBase<List<GetListResponseCommand>>.Failure(new Error("Flashcard set not found"));
                }

                var listFlashcard = await _flashcardRepository.GetAllFlashcardsAsync(request.flashcardSetId, request.UserId);
                var listFlashcardResponse = listFlashcard.Select(f =>
                {
                    // Only the requesting user's progress row is loaded.
                    var progress = f.FlashcardProgresses.FirstOrDefault();
                    return new GetListResponseCommand
                    {
                        FlashcardSetId = f.FlashcardSetId,
                        FlashcardId = f.FlashcardId,
                        Vobcabulary = f.Vobcabulary,
                        Meaning = f.Mean,
                        Example = f.Example,
                        Image = f.Image,
                        IsLearned = progress?.IsLearned ?? false,
                        IsStared = progress?.IsStared ?? false
                    };
                }).ToList();
                return ResultBase<List<GetListResponseCommand>>.Success(listFlashcardResponse);
            }
            catch(Exception ex)
            {
                return ResultBase<List<GetListResponseCommand>>.Failure(new Error(ex.Message));
            }
        }
    }
}
