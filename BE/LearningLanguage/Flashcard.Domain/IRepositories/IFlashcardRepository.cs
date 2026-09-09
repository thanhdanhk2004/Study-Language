using Flashcard.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardRepository
    {
        Task<List<Flashcard.Domain.Entities.Flashcard>> GetAllFlashcardsAsync(int flashcardSetId);
        Task<bool> CreateFlashcardAsync(Flashcard.Domain.Entities.Flashcard flashcard);
        Task<bool> UpdateFlashcardAsync(Flashcard.Domain.Entities.Flashcard flashcard);
        Task<bool> DeleteFlashcardAsync(int flashcardId);
        Task<Flashcard.Domain.Entities.Flashcard> GetFlashcardAsync(int flashcardId);
    }
}
