using Identity.Domain.Entities;
using Identity.Domain.Repositories;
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
        public async Task AddAsync(Account account)
        {
            await _context.Accounts.AddAsync(account);
        }

        public async Task<bool> IsUserNameExistsAsync(string userName)
        {
            return await _context.Accounts.AnyAsync(u => u.UserName == userName);
        }
    }
}
