using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardShare.GetPermissions
{
    public class GetSharePermissionsQuery : IRequest<ResultBase<List<SharePermissionDTO>>>
    {
    }
}
