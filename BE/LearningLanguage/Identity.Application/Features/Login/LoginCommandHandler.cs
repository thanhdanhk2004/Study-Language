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
        private readonly IPasswordHash _passwordHash;

        public LoginCommandHandler(IAccountRepositories accountRepositories, IJwtService jwtService, IRefreshToken refreshToken, IRefreshTokenRepositories refreshTokenRepositories, IRoleRepositories roleRepositories, IPasswordHash passwordHash)
        {
            _accountRepository = accountRepositories;
            _jwtService = jwtService;
            _refreshToken = refreshToken;
            _refreshTokenRepositories = refreshTokenRepositories;
            _roleRepositories = roleRepositories;
            _passwordHash = passwordHash;
        }

        public async Task<ResultBase<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            //request.Password = _passwordHash.Hash(request.Password);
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
                    Expires = DateTime.UtcNow.AddDays(30),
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
