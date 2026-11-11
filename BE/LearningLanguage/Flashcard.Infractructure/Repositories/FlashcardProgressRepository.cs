using DashboardDomain.Entities;
using Flashcard.Domain.Entities;
using Flashcard.Domain.IRepositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;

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
                if (flashcardProgress == null)
                {
                    throw new ArgumentNullException(nameof(flashcardProgress), "Flashcard progress cannot be null.");
                }

                if (flashcardProgress.IsLearned)
                {
                    var studyActivity = await _context.StudyActivities.FirstOrDefaultAsync(sa => sa.UserId == flashcardProgress.UserId && sa.Date.Date == DateTime.Now.Date);
                    if (studyActivity == null)
                    {
                        StudyActivity obj = new StudyActivity
                        {
                            UserId = flashcardProgress.UserId,
                            Date = DateTime.Now,
                            TotalFlashcards = 1
                        };
                        _context.StudyActivities.Add(obj);
                    }
                    else
                    {
                        studyActivity.TotalFlashcards++;
                        _context.StudyActivities.Update(studyActivity);
                    }
                }

                _context.FlashcardProgresses.Add(flashcardProgress);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                throw new Exception($"An error occurred while creating flashcard progress: {ex.Message}", ex);
            }
        }

        public async Task<FlashcardProgress?> GetFlashcardProgressAsync(int flashcardId, int userId)
        {
            try
            {
                if (flashcardId <= 0)
                {
                    throw new ArgumentException("Flashcard ID must be greater than zero.", nameof(flashcardId));
                }
                return await _context.FlashcardProgresses.FirstOrDefaultAsync(fp => fp.FlashcardId == flashcardId && fp.UserId == userId);
            }
            catch (Exception ex)
            {
                throw new Exception($"An error occurred while retrieving flashcard progress: {ex.Message}", ex);
            }
        }

        public async Task<Dictionary<string, int>> GetInfoFlashcardProgressAsync(int flashcardSetId, int userId)
        {
            try
            {
                if (flashcardSetId <= 0)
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

                // Progress rows are created lazily per user, so a flashcard without one counts as not learned / not starred.
                int totalFlashcards = await _context.Flashcards.CountAsync(f => f.FlashcardSetId == flashcardSetId);
                var userProgresses = _context.FlashcardProgresses
                    .Where(fp => fp.UserId == userId && fp.Flashcard.FlashcardSetId == flashcardSetId);
                int learnedFlashcards = await userProgresses.CountAsync(fp => fp.IsLearned);
                int starredFlashcards = await userProgresses.CountAsync(fp => fp.IsStared);

                dicFlashcardProgress["TotalFlashcards"] = totalFlashcards;
                dicFlashcardProgress["TotalLearnedFlashcards"] = learnedFlashcards;
                dicFlashcardProgress["TotalUnlearnedFlashcards"] = totalFlashcards - learnedFlashcards;
                dicFlashcardProgress["TotalStartedFlashcards"] = starredFlashcards;
                return dicFlashcardProgress;

            }
            catch (Exception ex)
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

                if (flashcardProgress.IsLearned)
                {
                    var studyActivity = await _context.StudyActivities.FirstOrDefaultAsync(sa => sa.UserId == flashcardProgress.UserId && sa.Date.Date == DateTime.Now.Date);
                    if (studyActivity == null)
                    {
                        StudyActivity obj = new StudyActivity
                        {
                            UserId = flashcardProgress.UserId,
                            Date = DateTime.Now,
                            TotalFlashcards = 1
                        };
                        _context.StudyActivities.Add(obj);
                    }
                    else
                    {
                        studyActivity.TotalFlashcards++;
                        _context.StudyActivities.Update(studyActivity);
                    }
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
