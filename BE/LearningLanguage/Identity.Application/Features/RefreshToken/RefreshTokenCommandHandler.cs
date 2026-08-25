using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Security.Principal;
using System.Text;
using User.Application.Features.Login;

namespace Identity.Application.Features.RefreshToken
{
    public class RefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, ResultBase<LoginResponse>>
    {
        private readonly IRefreshTokenRepositories _refreshTokenRepositories;
        private readonly IAccountRepositories _accountRepositories;
        private readonly IJwtService _jwtService;
        private readonly IRoleRepositories _roleRepositories;
        private readonly IRefreshToken _refreshToken;

        public RefreshTokenCommandHandler(IRefreshTokenRepositories refreshTokenRepositories, IAccountRepositories accountRepositories, IJwtService jwtService, IRoleRepositories roleRepositories, IRefreshToken refreshToken)
        {
            _refreshTokenRepositories = refreshTokenRepositories;
            _accountRepositories = accountRepositories;
            _refreshToken = refreshToken;
            _roleRepositories = roleRepositories;
            _jwtService = jwtService;
        }
        public async Task<ResultBase<LoginResponse>> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
        {
            var refreshToken = await _refreshTokenRepositories
            .GetAsync(request.RefreshToken);

            if (refreshToken == null)
            {
                return ResultBase<LoginResponse>.Failure(
                   new Error("Invalid refresh token."));
            }

            // 3. Check expiration
            if (refreshToken.Expires <= DateTime.UtcNow)
            {
                return ResultBase<LoginResponse>.Failure(
                    new Error("Refresh token has expired."));
            }

            // 4. Get user
            var userId = await _accountRepositories.getUserIdAsync(refreshToken.AccountID);

            if (userId == 0)
            {
                return ResultBase<LoginResponse>.Failure(new Error(
                    "User not found."));
            }

            // 5. Generate new access token
            var roleName = await _roleRepositories.getRoleName(refreshToken.AccountID);
            var newAccessToken = _jwtService
                .generateAccessToken(userId, roleName);

            // 6. Generate new refresh token
            Identity.Domain.Entities.RefreshToken newRefreshToken = new Identity.Domain.Entities.RefreshToken
            {
                RefreshTokenID = Guid.NewGuid(),
                Token = _refreshToken.GenerateRefeshToken(),
                AccountID = refreshToken.AccountID,
                Expires = DateTime.UtcNow.AddDays(7)
            };

            // 7. Revoke old refresh token
            await _refreshTokenRepositories.updateRevokeAsync(refreshToken);


            // 8. Save new refresh token
            await _refreshTokenRepositories
                .AddAsync(newRefreshToken);

            // 9. Return tokens
            return ResultBase<LoginResponse>.Success(
                new LoginResponse
                {
                    AccessToken = newAccessToken,
                    RefreshToken = newRefreshToken.Token,
                });
        }
    }
}
