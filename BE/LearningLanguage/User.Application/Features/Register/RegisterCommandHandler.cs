using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;
using User.Domain.Entities;
using User.Domain.Repositories;

namespace User.Application.Features.Register
{
    public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result>
    {
        private readonly IUserRepositories _userRepository;
        private readonly IAccountRepositories _accountRepository;
        private readonly IPasswordHash _hashPassword;

        public RegisterCommandHandler(IUserRepositories userRepository, IAccountRepositories accountRepository, IPasswordHash hashPassword)
        {
            _userRepository = userRepository;
            _accountRepository = accountRepository;
            _hashPassword = hashPassword;
        }

        public async Task<Result> Handle(RegisterCommand request, CancellationToken cancellationToken)
        {
            if (await _userRepository.IsEmailExistsAsync(request.Email))
                return Result.Failure(new Error(
                                    "User.EmailExists",
                                    "Email already exists."));  
            if (await _userRepository.IsPhoneExistsAsync(request.Phone))
                return Result.Failure(new Error("User.Phone", "Phone already exists"));
            if (await _accountRepository.IsUserNameExistsAsync(request.UserName))
                return Result.Failure(new Error("User.UserName", "UserName already exists"));
            throw new NotImplementedException();
            Users user = new Users{
                UserId = new Guid(),
                FirstName = request.FirstName,
                LastName = request.LastName,
                Avatar = request.Avatar,
                Phone = request.Phone,
                Email = request.Email,
                Sex = request.Sex,
            };
            await _userRepository.AddAsync(user);

            Account account = new Account
            {
                AccountID = new Guid(),
                UserName = request.UserName,
                HasPassword = _hashPassword.Hash(request.Password),
                UserID = user.UserId
            };

            await _accountRepository.AddAsync(account);
            return Result.Success();
        }

    }
}
