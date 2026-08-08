using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Register
{
    public class RegisterCommand : IRequest<Result>
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? UserName { get; set; }
        public string? Password { get; set; }
        public string? Avatar { get; set; }
    }
}
