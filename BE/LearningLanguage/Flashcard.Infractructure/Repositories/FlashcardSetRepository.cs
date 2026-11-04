using Flashcard.Domain.Entities;
using Flashcard.Domain.Enums;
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
