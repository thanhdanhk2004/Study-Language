using User.Domain.Entities;

namespace User.Domain.Repositories
{
    public interface IProfileRepositories
    {
        Task<Users> getProfileUser(int userId);
        Task<string> getUserNameAsync(int userId);
        Task<bool> updateProfileUserAsync(Users user);
    }
}
