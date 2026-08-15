using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Profile
{
    public class GetProfileCommandHandler : IRequestHandler<GetProfileCommand, ResultBase<GetProfileResponse>>
    {

        public Task<ResultBase<GetProfileResponse>> Handle(GetProfileCommand request, CancellationToken cancellationToken)
        {
            throw new NotImplementedException();
        }
    }
}
