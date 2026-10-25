using Speaking.Domain.Entities;

namespace Speaking.Domain.IRepositories
{
    public interface ICharacterRepository
    {
        Task<List<Characters>> GetAllAsync(CancellationToken ct = default);
        Task<Characters?> GetByIdAsync(int characterId, CancellationToken ct = default);
    }
}
