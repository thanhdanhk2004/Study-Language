using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Profile.Get
{
    public class GetProfileCommand : IRequest<ResultBase<ProfileResponse>>
    {
        public int UserId { get; set; }
    }
}
