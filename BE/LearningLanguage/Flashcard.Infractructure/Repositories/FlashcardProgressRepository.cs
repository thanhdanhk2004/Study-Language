using Flashcard.Domain.Entities;
using Flashcard.Domain.IRepositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;
using System.Linq;

namespace Flashcard.Infractructure.Repositories
{
    public class FlashcardProgressRepository : IFlashcardProgressRepository
    {
        private readonly AppDbContext _context;
        public FlashcardProgressRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> CreateFlashcardProgressAsync(FlashcardProgress flashcardProgress)
        {
            try
            {
                if(flashcardProgress == null)
                {
                    throw new ArgumentNullException(nameof(flashcardProgress), "Flashcard progress cannot be null.");
                }
                _context.FlashcardProgresses.Add(flashcardProgress);
                await _context.SaveChangesAsync();
                return true;
            }
            catch(Exception ex)
            {
                throw new Exception($"An error occurred while creating flashcard progress: {ex.Message}", ex);
            }
        }

        public async Task<FlashcardProgress> GetFlashcardProgressByFlashcardIdAsync(int flashcardId)
        {
            try
            {
                if(flashcardId <= 0)
                {
                    throw new ArgumentException("Flashcard ID must be greater than zero.", nameof(flashcardId));
                }
                return await _context.FlashcardProgresses.FirstOrDefaultAsync(fp => fp.FlashcardId == flashcardId);
            }
            catch (Exception ex)
            {
                throw new Exception($"An error occurred while retrieving flashcard progress: {ex.Message}", ex);
            }
        }

        public async Task<Dictionary<string, int>> GetInfoFlashcardProgressAsync(int flashcardSetId)
        {
            try
            {
                if(flashcardSetId <= 0)
                {
                    throw new ArgumentException("Flashcard Set ID must be greater than zero.", nameof(flashcardSetId));
                }
                Dictionary<string, int> dicFlashcardProgress = new Dictionary<string, int>
                {
                    ["TotalFlashcards"] = 0,
                    ["TotalLearnedFlashcards"] = 0,
                    ["TotalUnlearnedFlashcards"] = 0,
                    ["TotalStartedFlashcards"] = 0,
                };

                var listProgress = await _context.FlashcardSets.Join(_context.Flashcards, fs => fs.FlashcardSetId, f => f.FlashcardSetId, (fs, f) => new { fs, f })
                    .Join(_context.FlashcardProgresses, ff => ff.f.FlashcardId, fp => fp.FlashcardId, (ff, fp) => new { ff.fs, ff.f, fp })
                    .Where(x => x.fs.FlashcardSetId == flashcardSetId)
                    .GroupBy(x => 1)
                    .Select(g => new
                    {
                        TotalFlashcards = g.Count(),
                        LearnedFlashcards = g.Count(x => x.fp.IsLearned),
                        NotLearnedFlashcards = g.Count(x => !x.fp.IsLearned),
                        StartedFlashcards = g.Count(x => x.fp.IsStared),
                    }).AsNoTracking()
                    .ToListAsync();

                if (listProgress.Any())
                {
                    var progress = listProgress.First();
                    dicFlashcardProgress["TotalFlashcards"] = progress.TotalFlashcards;
                    dicFlashcardProgress["TotalLearnedFlashcards"] = progress.LearnedFlashcards;
                    dicFlashcardProgress["TotalUnlearnedFlashcards"] = progress.NotLearnedFlashcards;
                    dicFlashcardProgress["TotalStartedFlashcards"] = progress.StartedFlashcards;
                }
                return dicFlashcardProgress;
                    
            }
            catch(Exception ex)
            {
                throw new Exception($"An error occurred while retrieving flashcard progress: {ex.Message}", ex);
            }
        }

        public async Task<bool> UpdateFlashcardProgressAsync(FlashcardProgress flashcardProgress)
        {
            try
            {
                if (flashcardProgress == null)
                {
                    throw new ArgumentNullException(nameof(flashcardProgress), "Flashcard progress cannot be null.");
                }
                _context.FlashcardProgresses.Update(flashcardProgress);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                throw new Exception($"An error occurred while updating flashcard progress: {ex.Message}", ex);
            }
        }
    }
}
