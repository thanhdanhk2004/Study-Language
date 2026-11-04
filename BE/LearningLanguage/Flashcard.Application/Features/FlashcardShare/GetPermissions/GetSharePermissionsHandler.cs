using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardShare.GetPermissions
{
    public class GetSharePermissionsHandler : IRequestHandler<GetSharePermissionsQuery, ResultBase<List<SharePermissionDTO>>>
    {
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;

        public GetSharePermissionsHandler(IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }

        public async Task<ResultBase<List<SharePermissionDTO>>> Handle(GetSharePermissionsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var permissions = await _flashcardSetShareRepository.GetSharePermissionsAsync();
                var result = permissions
                    .Select(p => new SharePermissionDTO
                    {
                        SharePermissionId = p.SharePermissionId,
                        PermissionName = p.PermissionName
                    })
                    .ToList();
                return ResultBase<List<SharePermissionDTO>>.Success(result);
            }
            catch (Exception ex)
            {
                return ResultBase<List<SharePermissionDTO>>.Failure(new Error("GetSharePermissionsHandler.Handle", ex.Message));
            }
        }
    }
}
