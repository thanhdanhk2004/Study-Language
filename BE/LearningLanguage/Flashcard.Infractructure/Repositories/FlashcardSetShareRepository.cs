using Flashcard.Domain.Entities;

using Flashcard.Domain.Enums;
using Flashcard.Domain.IRepositories;
using Flashcard.Domain.Models;
using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;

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

        public async Task<List<Flashcard.Domain.Entities.SharePermission>> GetSharePermissionsAsync()
        {
            return await _context.SharePermissions
                .AsNoTracking()
                .OrderBy(p => p.SharePermissionId)
                .ToListAsync();
        }

        private IQueryable<FlashcardSetShare> SharedWithUserQuery(int userId)
        {
            return _context.FlashcardSetShares
                .Where(s => s.UserId == userId
                    && s.FlashcardSet.UserId != userId
                    && s.FlashcardSet.StatusFlashcard == StatusFlashcard.Published);
        }

        public async Task<int> CountSharedWithUserAsync(int userId)
        {
            return await SharedWithUserQuery(userId).CountAsync();
        }

        public async Task<List<SharedFlashcardSetInfo>> GetSharedWithUserAsync(int userId, int page, int pageSize)
        {
            var shares = await SharedWithUserQuery(userId)
                .OrderByDescending(s => s.CreateDate)
                .ThenByDescending(s => s.FlashcardSetShareId)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(s => new SharedFlashcardSetInfo
                {
                    ShareId = s.FlashcardSetShareId,
                    FlashcardSetId = s.FlashcardSetId,
                    FlashcardSetName = s.FlashcardSet.FlashcardSetName,
                    FlashcardSetDescription = s.FlashcardSet.FlashcardSetDescription,
                    OwnerName = _context.Users.Where(u => u.UserId == s.FlashcardSet.UserId).Select(u => u.FullName).FirstOrDefault(),
                    OwnerEmail = _context.Users.Where(u => u.UserId == s.FlashcardSet.UserId).Select(u => u.Email).FirstOrDefault(),
                    PermissionId = s.SharePermissionId,
                    PermissionName = s.SharePermission.PermissionName,
                    Message = s.Message,
                    SharedAt = s.CreateDate,
                    TotalCards = _context.Flashcards.Count(f => f.FlashcardSetId == s.FlashcardSetId),
                    // Progress rows are created lazily, so a card without one counts as not learned.
                    LearnedCards = _context.FlashcardProgresses.Count(p => p.UserId == userId && p.IsLearned && p.Flashcard.FlashcardSetId == s.FlashcardSetId)
                })
                .AsNoTracking()
                .ToListAsync();
            return shares;
        }

        public async Task<FlashcardSetShare> GetFlashcardSetShareAsync(int flashcardSetId, int userId)
        {
            if (flashcardSetId <= 0)
            {
                throw new ArgumentException("Flashcard set ID must be greater than zero.", nameof(flashcardSetId));
            }
            if (userId <= 0)
            {
                throw new ArgumentException("User ID must be greater than zero.", nameof(userId));
            }

            var flashcardSetShare = await _context.FlashcardSetShares
                .FirstOrDefaultAsync(s => s.FlashcardSetId == flashcardSetId && s.UserId == userId);
            return flashcardSetShare;
        }
    }
}
