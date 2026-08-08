using User.Domain.Entities;

namespace User.Domain.Repositories
{
    public interface IUserRepositories
    {
        Task<bool> IsEmailExistsAsync(string email);
        Task AddAsync(Users user);
    }
}
