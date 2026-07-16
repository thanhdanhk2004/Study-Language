using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;
using User.Domain.Repositories;

namespace User.Application.Features.Register
{
    public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result>
    {
        private readonly IUserRepositories _userRepository;
        private readonly IAccountRepositories _accountRepository;

        public RegisterCommandHandler(IUserRepositories userRepository, IAccountRepositories accountRepository)
        {
            _userRepository = userRepository;
            _accountRepository = accountRepository;
        }

        public async Task<Result> Handle(RegisterCommand request, CancellationToken cancellationToken)
        {
            if (await _userRepository.IsEmailExistsAsync(request.Email))
                return Result.Failure("Email already exists");
            if (await _userRepository.IsPhoneExistsAsync(request.Phone))
                return Result.Failure("Phone already exists");
            if (await _accountRepository.IsUserNameExistsAsync(request.UserName))
                return Result.Failure("UserName already exists");
            throw new NotImplementedException();
        }

    }
}
