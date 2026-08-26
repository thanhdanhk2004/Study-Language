using Identity.Domain.Repositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Identity.Application.Features.Logout
{
    internal class LogoutCommandHandler : IRequestHandler<LogoutCommand, Result>
    {
        private readonly IRefreshTokenRepositories _refreshTokenRepositories;
        public LogoutCommandHandler(IRefreshTokenRepositories refreshTokenRepositories)
        {
            _refreshTokenRepositories = refreshTokenRepositories;
        }

        public async Task<Result> Handle(LogoutCommand request, CancellationToken cancellationToken)
        {
            var refreshToken = await _refreshTokenRepositories.GetAsync(request.RefreshToken);
            if(refreshToken is null)
            {
                return Result.Failure(new Error("Refresh token not found."));
            }
            
            await _refreshTokenRepositories.updateRevokeAsync(refreshToken);

            return Result.Success();
        }
    }
}
