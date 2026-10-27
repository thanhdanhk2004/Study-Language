using Flashcard.Domain.IRepositories;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Infractructure.Repositories
{
    public class FlashcardSetShareRepository : IFlashcardSetShareRepository
    {
        private readonly AppDbContext _context;
        public FlashcardSetShareRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<string> CheckEmailExistsAsync(string emails)
        {
            
        }

        public Task<bool> ShareFlashcardSetAsync(int flashcardSetId, string shareWithEmail, string? message, int permissionId)
        {
            _context.Database.ExecuteSqlAsync($"Call AddFlashcardSetShare({flashcardSetId}, {shareWithEmail}, {message}, {permissionId})");

            return Task.FromResult(true);
        }
    }
}
