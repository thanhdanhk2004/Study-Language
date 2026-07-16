using Identity.Domain.Entities;

namespace Identity.Domain.Repositories
{
    public interface IAccountRepositories
    {
        Task<bool> IsUserNameExistsAsync(string userName);
        Task AddAsync(Account account);
        Task AddAccountRoleAsync(AccountRole accountRole);

    }
}
