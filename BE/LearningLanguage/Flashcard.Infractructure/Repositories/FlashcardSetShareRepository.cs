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

        public async Task<string> CheckEmailExistsAsync(string input)
        {
            var emails = input
                        .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                        .Select(e => e.ToLowerInvariant())
                        .Distinct()
                        .ToList();

            if (emails.Count == 0) return "";

            // Lấy các email đã có trong DB
            var existing = await _context.Users
                .Where(u => emails.Contains(u.Email.ToLower()))
                .Select(u => u.Email.ToLower())
                .ToListAsync();

            // Trả về các email không có trong DB
            return string.Join(",", emails.Except(existing));
        }



        public Task<bool> ShareFlashcardSetAsync(int flashcardSetId, string shareWithEmail, string? message, int permissionId)
        {
            _context.Database.ExecuteSqlAsync($"Call AddFlashcardSetShare({flashcardSetId}, {shareWithEmail}, {message}, {permissionId})");

            return Task.FromResult(true);
        }
    }
}
