using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using User.Domain.Entities;
using User.Domain.Repositories;

namespace User.Infractructure.Repositories
{
    public class ProfileRepositories : IProfileRepositories
    {
        private readonly AppDbContext _context;
        public ProfileRepositories(AppDbContext context)
        {
            _context = context;
        }
        public async Task<Users> getProfileUser(int userId)
        {
            try
            {
                if (userId <= 0)
                {
                    throw new ArgumentException("Invalid user ID.");
                }
                return await _context.Users.FindAsync(userId) ?? throw new Exception("User not found.");
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }

        public async Task<string> getUserNameAsync(int userId)
        {
            try
            {
                if (userId <= 0)
                {
                    throw new ArgumentException("Invalid user ID.");
                }
                return await _context.Accounts.Where(a => a.UserID == userId).Select(a => a.UserName).FirstOrDefaultAsync() ?? throw new Exception("User not found.");
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }

        public async Task<bool> updateProfileUserAsync(Users user)
        {
            try
            {
                if (user == null)
                {
                    throw new ArgumentNullException(nameof(user), "User cannot be null.");
                }

                _context.Users.Update(user);
                return await _context.SaveChangesAsync() > 0;
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message);
            }
        }
    }
}
