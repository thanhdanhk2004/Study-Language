using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using User.Domain.Entities;
using User.Domain.Repositories;

namespace User.Infractructure.Repositories
{
    public class UserRepositories : IUserRepository
    {
        private readonly AppDbContext _context;
        public UserRepositories(AppDbContext context)
        {
            _context = context;
        }
        public async Task AddAsync(Users user)
        {
            await _context.Users.AddAsync(user);
        }

        public async Task<bool> IsEmailExistsAsync(string email)
        {
            return await _context.Users.AnyAsync(u => u.Email == email);
        }

        public async Task<bool> IsPhoneExistsAsync(string phone)
        {
            return await _context.Users.AnyAsync(u => u.Phone == phone);
        }
    }
}
