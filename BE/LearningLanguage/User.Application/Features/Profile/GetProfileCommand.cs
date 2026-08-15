using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Profile
{
    public class GetProfileCommand : IRequest<ResultBase<GetProfileResponse>>
    {
        public int UserId { get; set; }
    }
}
