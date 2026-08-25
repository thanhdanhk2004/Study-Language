using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using User.Application.Features.Login;

namespace Identity.Application.Features.RefreshToken
{
    public class RefreshTokenCommand: IRequest<ResultBase<LoginResponse>>
    {
        public string RefreshToken { get; set; } = null!;
    }
}
