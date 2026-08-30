using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Identity.Application.Features.Logout
{
    public class LogoutCommand:IRequest<Result>
    {
        public string RefreshToken { get; set; }
    }
}
