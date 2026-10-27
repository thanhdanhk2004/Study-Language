using Flashcard.Domain.IRepositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Flashcard.Infractructure.Repositories
{
    public class FlashcardRepository : IFlashcardRepository
    {
        private readonly AppDbContext _context;
        public FlashcardRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<int> CreateFlashcardAsync(Domain.Entities.Flashcard flashcard)
        {
            if (flashcard == null) throw new ArgumentNullException(nameof(flashcard));
            _context.Flashcards.Add(flashcard);
            await _context.SaveChangesAsync();
            return flashcard.FlashcardId;
        }

        public async Task<bool> DeleteFlashcardAsync(int flashcardId)
        {
            var flashcard = _context.Flashcards.FirstOrDefault(f => f.FlashcardId == flashcardId);
            if (flashcard == null) throw new ArgumentNullException(nameof(flashcard));

            _context.Flashcards.Remove(flashcard);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<Domain.Entities.Flashcard>> GetAllFlashcardsAsync(int flashcardSetId, int userId)
        {
            if (flashcardSetId <= 0)
            {
                throw new ArgumentException("Flashcard set ID must be greater than zero.", nameof(flashcardSetId));
            }
            var listFlashcards = await _context.Flashcards
                .Include(f => f.FlashcardProgresses.Where(fp => fp.UserId == userId))
                .Where(f => f.FlashcardSetId == flashcardSetId)
                .OrderBy(f => f.FlashcardId)
                .AsNoTracking()
                .ToListAsync();
            return listFlashcards;
        }

        public async Task<int> CountByFlashcardSetAsync(int flashcardSetId)
        {
            return await _context.Flashcards.CountAsync(f => f.FlashcardSetId == flashcardSetId);
        }

        public async Task<Domain.Entities.Flashcard> GetFlashcardAsync(int flashcardId)
        {
            if (flashcardId <= 0)
            {
                throw new ArgumentException("Flashcard ID must be greater than zero.", nameof(flashcardId));
            }
            var flashcard = await _context.Flashcards.FirstOrDefaultAsync(f => f.FlashcardId == flashcardId);
            return flashcard;
        }

        public async Task<bool> UpdateFlashcardAsync(Domain.Entities.Flashcard flashcard)
        {
            if (flashcard == null)
                throw new ArgumentNullException(nameof(flashcard));

            var flashcardExising = await _context.Flashcards.FirstOrDefaultAsync(f => f.FlashcardId == flashcard.FlashcardId);
            if (flashcardExising == null)
                throw new ArgumentNullException(nameof(flashcard));

            flashcardExising.Vobcabulary = flashcard.Vobcabulary;
            flashcardExising.Mean = flashcard.Mean;
            flashcardExising.Example = flashcard.Example;
            flashcardExising.Image = flashcard.Image;
            flashcardExising.UpdatedDate = DateTime.UtcNow;
            flashcardExising.StatusFlashcard = flashcard.StatusFlashcard;
            _context.Flashcards.Update(flashcardExising);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
