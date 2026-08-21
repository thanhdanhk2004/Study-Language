using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Profile
{
    public class ProfileCommand : IRequest<ResultBase<ProfileResponse>>
    {
        public int UserId { get; set; }
    }
}
