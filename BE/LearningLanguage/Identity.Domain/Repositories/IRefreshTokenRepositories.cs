using Identity.Domain.Entities;

namespace Identity.Domain.Repositories
{
    public interface IRefreshTokenRepositories
    {
        Task AddAsync(RefreshToken refreshToken);
        Task<RefreshToken> GetAsync(string refreshToken);
        Task<bool> updateRevokeAsync(RefreshToken refreshToken);
    }
}
