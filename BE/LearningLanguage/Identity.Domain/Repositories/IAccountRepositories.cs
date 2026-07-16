using Identity.Domain.Entities;

namespace Identity.Domain.Repositories
{
    public interface IAccountRepository
    {
        Task<bool> IsUserNameExistsAsync(string userName);
        Task AddAsync(Account account);
    }
}
