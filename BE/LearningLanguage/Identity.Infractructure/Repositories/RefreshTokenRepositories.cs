using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Identity.Infractructure.Repositories
{
    public class RefreshTokenRepositories : IRefreshTokenRepositories
    {
        private readonly AppDbContext _context;
        public RefreshTokenRepositories(AppDbContext context)
        {
            _context = context;
        }
        public async Task AddAsync(RefreshToken refreshToken)
        {
            _context.RefreshTokens.Add(refreshToken);
            await _context.SaveChangesAsync();
        }

        public async Task<RefreshToken> GetAsync(string refreshToken)
        {
            return await _context.RefreshTokens.FirstOrDefaultAsync(rt => rt.Token == refreshToken);
        }

        public async Task<bool> updateRevokeAsync(RefreshToken refreshToken)
        {
            refreshToken.RevokeToken = DateTime.UtcNow;
            _context.RefreshTokens.Update(refreshToken);
            await _context.SaveChangesAsync();
            return true;
        }

    }
}
