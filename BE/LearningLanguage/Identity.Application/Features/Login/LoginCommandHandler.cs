using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Login
{
    public class LoginCommandHandler : IRequestHandler<LoginCommand, ResultBase<LoginResponse>>
    {
        private readonly IAccountRepositories _accountRepository;
        private readonly IJwtService _jwtService;
        private readonly IRefreshToken _refreshToken;
        private readonly IRoleRepositories _roleRepositories;

        public LoginCommandHandler(IAccountRepositories accountRepositories, IJwtService jwtService, IRefreshToken refreshToken, IRoleRepositories roleRepositories)
        {
            _accountRepository = accountRepositories;
            _jwtService = jwtService;
            _refreshToken = refreshToken;
            _roleRepositories = roleRepositories;
        }

        public async Task<ResultBase<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            var account = await _accountRepository.checkAccount(request.UserName, request.Password);
            if (account == null)
            {
                return ResultBase<LoginResponse>.Failure(new Error("Invalid username or password"));
            }

            var roleName = await _roleRepositories.getRoleName(account.UserID);

            return ResultBase<LoginResponse>.Success(new LoginResponse
            {
                AccessToken = _jwtService.generateAccessToken(account.UserID, roleName),
                RefreshToken = _refreshToken.GenerateRefeshToken()
            });
        }
    }
}
