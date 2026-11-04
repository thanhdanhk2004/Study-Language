using Flashcard.Domain.Entities;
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



        public async Task<bool> ShareFlashcardSetAsync(int flashcardSetId, string shareWithEmail, string? message, int permissionId)
        {
            var emails = shareWithEmail
                        .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                        .Select(e => e.ToLowerInvariant())
                        .Distinct()
                        .ToList();

            var userIds = await _context.Users
                .Where(u => emails.Contains(u.Email!))
                .Select(u => u.UserId)
                .ToListAsync();

            // Bỏ qua những user đã được share set này (unique index FlashcardSetId + UserId)
            var sharedUserIds = await _context.FlashcardSetShares
                .Where(s => s.FlashcardSetId == flashcardSetId && userIds.Contains(s.UserId))
                .Select(s => s.UserId)
                .ToListAsync();

            var newShares = userIds.Except(sharedUserIds)
                .Select(userId => new FlashcardSetShare
                {
                    FlashcardSetId = flashcardSetId,
                    UserId = userId,
                    Message = message,
                    SharePermissionId = permissionId
                });

            _context.FlashcardSetShares.AddRange(newShares);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}
