using MediatR;
using SharedKernel.Result;

namespace User.Application.Features.Profile.Update
{
    public class UpdateProfileCommand : IRequest<Result>
    {
        public int UserId { get; set; }
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Avatar { get; set; }
    }
}
