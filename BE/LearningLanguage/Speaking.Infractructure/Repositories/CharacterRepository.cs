using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using Speaking.Domain.Entities;
using Speaking.Domain.IRepositories;

namespace Speaking.Infractructure.Repositories
{
    public class CharacterRepository : ICharacterRepository
    {
        private readonly AppDbContext _context;
        public CharacterRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<List<Characters>> GetAllAsync(CancellationToken ct = default)
            => _context.Characters.OrderBy(c => c.Id).ToListAsync(ct);

        public Task<Characters?> GetByIdAsync(int characterId, CancellationToken ct = default)
            => _context.Characters.FirstOrDefaultAsync(c => c.Id == characterId, ct);

        public Task<string?> GetVoiceAsync(int characterId, string languageCode, CancellationToken ct = default)
            => _context.CharacterVoices
                .Where(v => v.CharacterId == characterId && v.LanguageCode == languageCode)
                .Select(v => v.VoiceName)
                .FirstOrDefaultAsync(ct);
    }
}
