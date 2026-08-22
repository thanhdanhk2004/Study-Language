using MediatR;
using SharedKernel.Result;
using User.Domain.Repositories;

namespace User.Application.Features.Profile.Update
{
    public class UpdateProfileHandler : IRequestHandler<UpdateProfileCommand, Result>
    {
        private readonly IProfileRepositories UserRepository;
        public UpdateProfileHandler(IProfileRepositories userRepository)
        {
            UserRepository = userRepository;
        }


        public async Task<Result> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await UserRepository.getProfileUser(request.UserId);
                if (user == null)
                {
                    return await Task.FromResult(Result.Failure(new Error("UpdateProfileHandler.Handle", "User not found.")));
                }

                user.FullName = request.FullName ?? user.FullName;
                user.Email = request.Email ?? user.Email;
                user.Avatar = request.Avatar ?? user.Avatar;

                bool isUpdated = await UserRepository.updateProfileUserAsync(user);
                if (isUpdated)
                    return await Task.FromResult(Result.Success("Profile updated successfully."));
                return await Task.FromResult(Result.Failure(new Error("UpdateProfileHandler.Handle", "Failed to update profile.")));
            }
            catch (Exception ex)
            {
                return await Task.FromResult(Result.Failure(new Error("UpdateProfileHandler.Handle", ex.Message)));
            }
        }
    }
}
