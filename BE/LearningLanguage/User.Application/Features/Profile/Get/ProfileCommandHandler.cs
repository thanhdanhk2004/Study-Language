using MediatR;
using SharedKernel.Result;
using User.Domain.Repositories;

namespace User.Application.Features.Profile.Get
{
    public class ProfileCommandHandler : IRequestHandler<GetProfileCommand, ResultBase<ProfileResponse>>
    {
        private readonly IProfileRepositories _profileRepositories;
        public ProfileCommandHandler(IProfileRepositories profileRepositories)
        {
            _profileRepositories = profileRepositories;
        }
        public async Task<ResultBase<ProfileResponse>> Handle(GetProfileCommand request, CancellationToken cancellationToken)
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
