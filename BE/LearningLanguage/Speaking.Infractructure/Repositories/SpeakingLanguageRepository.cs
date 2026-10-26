using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using Speaking.Domain.Entities;
using Speaking.Domain.IRepositories;

namespace Speaking.Infractructure.Repositories
{
    public class SpeakingLanguageRepository : ISpeakingLanguageRepository
    {
        private readonly AppDbContext _context;
        public SpeakingLanguageRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<List<SpeakingLanguages>> GetAllAsync(CancellationToken ct = default)
            => _context.SpeakingLanguages
                .Include(l => l.CharacterVoices)
                .OrderBy(l => l.DisplayOrder)
                .ToListAsync(ct);

        public Task<SpeakingLanguages?> GetByCodeAsync(string code, CancellationToken ct = default)
            => _context.SpeakingLanguages.FirstOrDefaultAsync(l => l.Code == code, ct);
    }
}
