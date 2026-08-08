using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Login
{
    public class LoginCommand : IRequest<ResultBase<LoginResponse>>
    {
        public string UserName { get; set; }
        public string Password { get; set; }
    }
}
