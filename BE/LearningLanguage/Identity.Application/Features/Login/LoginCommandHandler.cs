using Identity.Domain.Entities;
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
        private readonly IRefreshTokenRepositories _refreshTokenRepositories;
        private readonly IRoleRepositories _roleRepositories;
        public LoginCommandHandler(IAccountRepositories accountRepositories, IJwtService jwtService, IRefreshToken refreshToken, IRefreshTokenRepositories refreshTokenRepositories, IRoleRepositories roleRepositories)
        {
            _accountRepository = accountRepositories;
            _jwtService = jwtService;
            _refreshToken = refreshToken;
            _refreshTokenRepositories = refreshTokenRepositories;
            _roleRepositories = roleRepositories;
        }

        public async Task<ResultBase<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            var account = await _accountRepository.checkAccount(request.UserName, request.Password);
            if (account == null)
            {
                return ResultBase<LoginResponse>.Failure(new Error("Invalid username or password"));
            }
            try
            {
                var roleName = await _roleRepositories.getRoleName(account.UserID);
                RefreshToken refreshToken = new RefreshToken
                {
                    RefreshTokenID = Guid.NewGuid(),
                    Token = _refreshToken.GenerateRefeshToken(),
                    AccountID = account.AccountID,
                    Expires = DateTime.UtcNow.AddDays(7)
                };

                await _refreshTokenRepositories.AddAsync(refreshToken);

                return ResultBase<LoginResponse>.Success(new LoginResponse
                {
                    AccessToken = _jwtService.generateAccessToken(account.UserID, roleName),
                    RefreshToken = refreshToken.Token
                });
            }
            catch (Exception ex)
            {
                return ResultBase<LoginResponse>.Failure(new Error("An error occurred while processing the request: " + ex.Message));
            }
        }
    }
}
