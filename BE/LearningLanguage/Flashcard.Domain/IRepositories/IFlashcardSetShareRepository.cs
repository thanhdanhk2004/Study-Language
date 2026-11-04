using Flashcard.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardSetShareRepository
    {
        Task<bool> ShareFlashcardSetAsync(int flashcardSetId, string shareWithEmail, string? message, int permissionId);
        Task<string> CheckEmailExistsAsync(string input);
        Task<List<Flashcard.Domain.Models.SharedFlashcardSetInfo>> GetSharedWithUserAsync(int userId, int page, int pageSize);
        Task<int> CountSharedWithUserAsync(int userId);
        Task<List<SharePermission>> GetSharePermissionsAsync();
        Task<FlashcardSetShare> GetFlashcardSetShareAsync(int flashcardSetId, int userId);
    }
}
