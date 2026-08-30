using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using Isopoh.Cryptography.Argon2;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;


namespace Identity.Infractructure.Repositories
{
    public class AccountRepositories : IAccountRepositories
    {
        private readonly AppDbContext _context;
        public AccountRepositories(AppDbContext context)
        {
            _context = context;
        }

        //Register repository
        public async Task AddAccountRoleAsync(AccountRole accountRole)
        {
            _context.AccountRoles.Add(accountRole);
            await _context.SaveChangesAsync();
        }

        public async Task AddAsync(Account account)
        {
            _context.Accounts.Add(account);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> IsUserNameExistsAsync(string userName)
        {
            return await _context.Accounts.AnyAsync(u => u.UserName == userName);
        }

        //Login repository
        public async Task<Account> checkAccount(string userName, string password)
        {
            var account = await _context.Accounts.FirstOrDefaultAsync(u => u.UserName.ToLower() == userName.ToLower());
            if (account == null)
            {
                return null;
            }
            bool isPasswordValid = Argon2.Verify(account.HasPassword, password);
            if (!isPasswordValid)
                return null;
            return account;
        }

        public async Task<int> getUserIdAsync(int accountID)
        {
            return await _context.Accounts.Where(a => a.AccountID == accountID).Select(a => a.UserID).FirstOrDefaultAsync();
        }
    }
}
