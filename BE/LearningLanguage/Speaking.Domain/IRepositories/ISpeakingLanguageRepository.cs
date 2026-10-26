using Speaking.Domain.Entities;

namespace Speaking.Domain.IRepositories
{
    public interface ISpeakingLanguageRepository
    {
        /// <summary>All languages ordered for display, with their character voices loaded.</summary>
        Task<List<SpeakingLanguages>> GetAllAsync(CancellationToken ct = default);
        Task<SpeakingLanguages?> GetByCodeAsync(string code, CancellationToken ct = default);
    }
}
