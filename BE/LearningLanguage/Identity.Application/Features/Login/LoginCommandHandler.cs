using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Login
{
    public class LoginCommandHandler : IRequestHandler<LoginCommand, ResultBase<LoginResponse>>
    {
        private readonly IAccountRepositories _accountRepository;

        public LoginCommandHandler(IAccountRepositories accountRepositories)
        {
            _accountRepository = accountRepositories;
        }

        public Task<ResultBase<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            throw new NotImplementedException();
        }
    }
}
