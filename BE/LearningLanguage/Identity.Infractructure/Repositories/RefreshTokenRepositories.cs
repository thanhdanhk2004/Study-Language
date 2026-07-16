using Identity.Domain.Entities;
using Identity.Domain.Repositories;
using LanguageLearning.Persistence.Persistence;
using System;
using System.Collections.Generic;
using System.Text;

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
    }
}
