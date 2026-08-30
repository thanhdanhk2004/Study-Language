using Identity.Domain.Entities;

namespace Identity.Domain.Repositories
{
    public interface IAccountRepositories
    {
        //Register
        Task<bool> IsUserNameExistsAsync(string userName);
        Task AddAsync(Account account);
        Task AddAccountRoleAsync(AccountRole accountRole);

        //Login
        Task<Account> checkAccount(string userName, string hashPassword);

        //RefreshToken
        Task<int> getUserIdAsync(int accountID);

    }
}
