using MediatR;
using SharedKernel.Result;
using User.Domain.Repositories;

namespace User.Application.Features.Profile
{
    public class ProfileCommandHandler : IRequestHandler<ProfileCommand, ResultBase<ProfileResponse>>
    {
        private readonly IProfileRepositories _profileRepositories;
        public ProfileCommandHandler(IProfileRepositories profileRepositories)
        {
            _profileRepositories = profileRepositories;
        }
        public async Task<ResultBase<ProfileResponse>> Handle(ProfileCommand request, CancellationToken cancellationToken)
        {
            try
            {
                ProfileResponse profileResponse = new ProfileResponse();
                var profile = await _profileRepositories.getProfileUser(request.UserId);
                if (profile != null)
                {
                    profileResponse.FullName = profile.FullName;
                    profileResponse.Email = profile.Email;
                    profileResponse.Avatar = profile.Avatar;
                    profileResponse.UserName = await _profileRepositories.getUserNameAsync(request.UserId);
                }
                return ResultBase<ProfileResponse>.Success(profileResponse);
            }
            catch (Exception ex)
            {
                return ResultBase<ProfileResponse>.Failure(new Error(ex.Message));
            }
        }
    }
}
