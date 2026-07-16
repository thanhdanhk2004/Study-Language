using FluentValidation;

namespace User.Application.Features.Register
{
    public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
    {
        public RegisterCommandValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("Invalid email format.");
            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required.")
                .MinimumLength(6).WithMessage("Password must be at least 6 characters long.");
            RuleFor(x => x.ConfirmPassword)
                .Equal(x => x.Password).WithMessage("Passwords do not match.");
            RuleFor(x => x.UserName)
                .NotEmpty().WithMessage("UserName is required.");
            RuleFor(x => x.FirstName)
                .NotEmpty().WithMessage("FirstName is required.");
            RuleFor(x => x.LastName)
                .NotEmpty().WithMessage("LastName is required.");
        }

    }
}
