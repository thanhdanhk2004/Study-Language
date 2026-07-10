using Identity.Domain.Entities;

namespace Identity.Domain.Repositories
{
    internal interface IAccountRepository
    {
        Task<bool> IsUserNameExistsAsync(string email);
        Task AddAsync(Account account);
    }
}
