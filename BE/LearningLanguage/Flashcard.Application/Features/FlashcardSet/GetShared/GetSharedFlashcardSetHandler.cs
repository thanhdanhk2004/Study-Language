using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.GetShared
{
    public class GetSharedFlashcardSetHandler : IRequestHandler<GetSharedFlashcardSetQuery, ResultBase<GetSharedFlashcardSetResponse>>
    {
        private const int MaxPageSize = 50;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;

        public GetSharedFlashcardSetHandler(IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }

        public async Task<ResultBase<GetSharedFlashcardSetResponse>> Handle(GetSharedFlashcardSetQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.UserID <= 0)
                    return ResultBase<GetSharedFlashcardSetResponse>.Failure(new Error("Invalid UserID"));

                var page = Math.Max(1, request.Page);
                var pageSize = Math.Clamp(request.PageSize, 1, MaxPageSize);

                var total = await _flashcardSetShareRepository.CountSharedWithUserAsync(request.UserID);
                var items = await _flashcardSetShareRepository.GetSharedWithUserAsync(request.UserID, page, pageSize);

                var response = new GetSharedFlashcardSetResponse
                {
                    TotalItem = total,
                    FlashcardSets = items.Select(i => new GetSharedFlashcardSetDTO
                    {
                        ShareId = i.ShareId,
                        FlashcardSetId = i.FlashcardSetId,
                        FlashcardSetName = i.FlashcardSetName,
                        FlashcardSetDescription = i.FlashcardSetDescription,
                        OwnerName = string.IsNullOrWhiteSpace(i.OwnerName) ? i.OwnerEmail : i.OwnerName,
                        PermissionId = i.PermissionId,
                        PermissionName = i.PermissionName,
                        Message = i.Message,
                        SharedAt = i.SharedAt,
                        TotalCards = i.TotalCards,
                        LearnedCards = i.LearnedCards
                    }).ToList()
                };
                return ResultBase<GetSharedFlashcardSetResponse>.Success(response);
            }
            catch (Exception ex)
            {
                return ResultBase<GetSharedFlashcardSetResponse>.Failure(new Error("GetSharedFlashcardSetHandler.Handle", ex.Message));
            }
        }
    }
}
