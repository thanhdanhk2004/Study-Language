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

        public async Task<ResultBase<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            var account = _accountRepository.checkAccount(request.UserName, request.Password);
            if (account == null)
            {
                return ResultBase<LoginResponse>.Failure(new Error("Invalid username or password"));
            }


        }
    }
}
