using Flashcard.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardProgressRepository
    {
        Task<Dictionary<string, int>> GetInfoFlashcardProgressAsync(int flashcardSetId);
        Task<bool> UpdateFlashcardProgressAsync(FlashcardProgress flashcardProgress);
        Task<bool> CreateFlashcardProgressAsync(FlashcardProgress flashcardProgress);
        Task<FlashcardProgress> GetFlashcardProgressByFlashcardIdAsync(int flashcardId);
    }
}
