using Flashcard.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardProgressRepository
    {
        Task<Dictionary<string, int>> GetInfoFlashcardProgressAsync(int flashcardSetId, int userId);
        Task<bool> UpdateFlashcardProgressAsync(FlashcardProgress flashcardProgress);
        Task<bool> CreateFlashcardProgressAsync(FlashcardProgress flashcardProgress);
        Task<FlashcardProgress?> GetFlashcardProgressAsync(int flashcardId, int userId);
    }
}
