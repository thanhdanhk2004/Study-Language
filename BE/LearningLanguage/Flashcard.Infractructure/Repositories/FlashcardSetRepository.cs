using Flashcard.Domain.Entities;
using Flashcard.Domain.IRepositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Flashcard.Infractructure.Repositories
{
    public class FlashcardSetRepository : IFlashcardsetRepository
    {
        private readonly AppDbContext _context;

        public FlashcardSetRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<int> CreateFlashcardSetAsync(FlashcardSet flashcardSet)
        {
            if (flashcardSet == null)
            {
                throw new ArgumentNullException(nameof(flashcardSet));
            }
            _context.FlashcardSets.Add(flashcardSet);
            await _context.SaveChangesAsync();
            return flashcardSet.FlashcardSetId;
        }

        public async Task<bool> DeleteFlashcardSetAsync(int flashcardSetId)
        {
            if (flashcardSetId <= 0)
            {
                throw new ArgumentException("Flashcard set ID must be greater than zero.", nameof(flashcardSetId));
            }
            var flashcardSet = await _context.FlashcardSets.FirstOrDefaultAsync(f => f.FlashcardSetId == flashcardSetId);
            if (flashcardSet == null)
            {
                throw new ArgumentNullException(nameof(flashcardSet));
            }
            _context.FlashcardSets.Remove(flashcardSet);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<FlashcardSet>> GetListFlashcardSetsAsync(int userId, int pageNumber, int pageSize)
        {
            if (userId <= 0)
            {
                throw new ArgumentException("User ID must be greater than zero.", nameof(userId));
            }
            var listFlashcardsets = await _context.FlashcardSets.Where(f => f.UserId == userId)
                .OrderBy(f => f.FlashcardSetId)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .AsNoTracking()
                .ToListAsync();
            return listFlashcardsets;
        }

        public async Task<int> getCountFlashcardSetsUser(int userId)
        {
            if (userId <= 0)
            {
                throw new ArgumentException("User ID must be greater than zero.", nameof(userId));
            }
            var count = await _context.FlashcardSets.CountAsync(f => f.UserId == userId);
            return count;
        }

        public async Task<FlashcardSet> GetFlashcardSetAsync(int flashcardSetId, int UserId)
        {
            if (flashcardSetId <= 0)
            {
                throw new ArgumentException("Flashcard set ID must be greater than zero.", nameof(flashcardSetId));
            }
            var flashcardSet = await _context.FlashcardSets.FirstOrDefaultAsync(f => f.FlashcardSetId == flashcardSetId && f.UserId == UserId);

            return flashcardSet;
        }


        public async Task<List<int>> GetLanguageIdsAsync(IReadOnlyCollection<int> flashcardSetIds)
        {
            return await _context.FlashcardSets
                .Where(f => flashcardSetIds.Contains(f.FlashcardSetId))
                .Select(f => f.LanguageID)
                .Distinct()
                .ToListAsync();
        }

        public async Task<Dictionary<int, int>> CountFlashcardsBySetAsync(IReadOnlyCollection<int> flashcardSetIds)
        {
            if (flashcardSetIds.Count == 0)
                return new Dictionary<int, int>();
            return await _context.Flashcards
                .Where(f => flashcardSetIds.Contains(f.FlashcardSetId))
                .GroupBy(f => f.FlashcardSetId)
                .Select(g => new { SetId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.SetId, x => x.Count);
        }

        public async Task<int> CreateMergedFlashcardSetAsync(FlashcardSet newSet, IReadOnlyList<int> sourceSetIds)
        {
            if (newSet == null)
                throw new ArgumentNullException(nameof(newSet));

            var sourceCards = await _context.Flashcards
                .Where(f => sourceSetIds.Contains(f.FlashcardSetId))
                .AsNoTracking()
                .ToListAsync();

            // Keep the order the user picked the sets in, then the original card order inside each set.
            var order = sourceSetIds.Select((id, index) => (id, index)).ToDictionary(x => x.id, x => x.index);
            newSet.Flashcards = sourceCards
                .OrderBy(f => order[f.FlashcardSetId])
                .ThenBy(f => f.FlashcardId)
                .Select(f => new Flashcard.Domain.Entities.Flashcard
                {
                    Vobcabulary = f.Vobcabulary,
                    Mean = f.Mean,
                    Example = f.Example,
                    Image = f.Image,
                    StatusFlashcard = f.StatusFlashcard
                })
                .ToList();

            _context.FlashcardSets.Add(newSet);
            await _context.SaveChangesAsync();
            return newSet.FlashcardSetId;
        }

        public async Task<bool> UpdateFlashcardSetAsync(FlashcardSet flashcardSet)
        {
            if (flashcardSet == null)
                return false;
            _context.FlashcardSets.Update(flashcardSet);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
