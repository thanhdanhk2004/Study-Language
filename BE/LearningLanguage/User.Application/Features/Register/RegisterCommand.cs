using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Register
{
    public class RegisterCommand : IRequest<Result>
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string UserName { get; set; }
        public string Password { get; set; }
        public string ConfirmPassword { get; set; }
        public string Avatar { get; set; }
        public string Sex { get; set; }
    }
}
