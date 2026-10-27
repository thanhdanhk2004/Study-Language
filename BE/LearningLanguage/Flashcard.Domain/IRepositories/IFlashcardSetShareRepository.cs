using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardSetShareRepository
    {
        Task<bool> ShareFlashcardSetAsync(int flashcardSetId, string shareWithEmail, string? message, int permissionId);
        Task<string> CheckEmailExistsAsync(string emails);
    }
}
