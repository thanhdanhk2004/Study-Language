using User.Domain.Entities;

namespace User.Domain.Repositories
{
    public interface IUserRepository
    {
        Task<bool> IsEmailExistsAsync(string email);
        Task<bool> IsPhoneExistsAsync(string phone);
        Task AddAsync(Users user);
    }
}
