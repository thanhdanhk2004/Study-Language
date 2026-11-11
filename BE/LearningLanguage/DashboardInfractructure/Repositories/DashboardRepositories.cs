using DashboardDomain.Entities;
using DashboardDomain.IRepositories;
using Flashcard.Domain.Enums;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardInfractructure.Repositories
{
    public class DashboardRepositories : IDashboardRepositories
    {
        private readonly AppDbContext _context;
        public DashboardRepositories(AppDbContext context)
        {
            _context = context;
        }
        public Task<StudyActivity> GetStudyActivityAsync(int userId)
        {
            throw new NotImplementedException();
        }

        public async Task<DashboardStatistic> GetDashboardStatisticAsync(int userId)
        {
            try
            {
                var sets = _context.FlashcardSets
                    .Where(s => s.UserId == userId && s.StatusFlashcard != StatusFlashcard.Deleted);

                // Days on which the user learned at least one card (one row per user per day).
                var studyDays = (await _context.StudyActivities
                        .Where(sa => sa.UserId == userId && sa.TotalFlashcards > 0)
                        .Select(sa => sa.Date)
                        .ToListAsync())
                    .Select(DateOnly.FromDateTime)
                    .ToHashSet();

                // Streak = consecutive days counted back from today. If the user has not studied
                // yet today, the streak is still alive and is counted back from yesterday.
                var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7)); // Vietnam time (UTC+7)
                var day = studyDays.Contains(today) ? today : today.AddDays(-1);
                int currentStreak = 0;
                while (studyDays.Contains(day))
                {
                    currentStreak++;
                    day = day.AddDays(-1);
                }

                return new DashboardStatistic
                {
                    CurrentStreak = currentStreak,
                    TotalFlashcardSets = await sets.CountAsync(),
                    TotalFlashcards = await _context.Flashcards.CountAsync(f =>
                        f.FlashcardSet.UserId == userId
                        && f.FlashcardSet.StatusFlashcard != StatusFlashcard.Deleted
                        && f.StatusFlashcard != StatusFlashcard.Deleted),
                    TotalFlashcardSetsStudied = await _context.FlashcardProgresses
                        .Where(p => p.UserId == userId && p.IsLearned
                                 && p.Flashcard.FlashcardSet.UserId == userId)
                        .Select(p => p.Flashcard.FlashcardSetId)
                        .Distinct()
                        .CountAsync()
                };
            }
            catch (Exception ex)
            {
                throw new Exception($"An error occurred while retrieving dashboard statistic: {ex.Message}", ex);
            }
        }
    }
}
