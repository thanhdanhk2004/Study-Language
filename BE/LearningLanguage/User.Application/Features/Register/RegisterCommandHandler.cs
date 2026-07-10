using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Register
{
    public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result>
    {
        public Task<Result> Handle(RegisterCommand request, CancellationToken cancellationToken)
        {
            throw new NotImplementedException();
        }

    }
}
