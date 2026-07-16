using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;
using User.Domain.Repositories;

namespace User.Application.Features.Register
{
    public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result>
    {
        private readonly IUserRepository _userRepository;
        private readonly IAccountRepositories _accountRepository;

        public RegisterCommandHandler(IUserRepository userRepository, IAccountRepositories accountRepository)
        {
            _userRepository = userRepository;
            _accountRepository = accountRepository;
        }

        public Task<Result> Handle(RegisterCommand request, CancellationToken cancellationToken)
        {
            throw new NotImplementedException();
        }

    }
}
