using Speaking.Domain.Entities;

namespace Speaking.Domain.IRepositories
{
    public interface ICharacterRepository
    {
        Task<List<Characters>> GetAllAsync(CancellationToken ct = default);
        Task<Characters?> GetByIdAsync(int characterId, CancellationToken ct = default);
        /// <summary>The character's voice for the language, or null when the character does not speak it.</summary>
        Task<string?> GetVoiceAsync(int characterId, string languageCode, CancellationToken ct = default);
    }
}
