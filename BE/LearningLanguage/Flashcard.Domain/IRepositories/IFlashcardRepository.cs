namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardRepository
    {
        Task<List<Flashcard.Domain.Entities.Flashcard>> GetAllFlashcardsAsync(int flashcardSetId, int userId);
        Task<int> CountByFlashcardSetAsync(int flashcardSetId);
        Task<int> CreateFlashcardAsync(Flashcard.Domain.Entities.Flashcard flashcard);
        Task<bool> UpdateFlashcardAsync(Flashcard.Domain.Entities.Flashcard flashcard);
        Task<bool> DeleteFlashcardAsync(int flashcardId);
        Task<Flashcard.Domain.Entities.Flashcard> GetFlashcardAsync(int flashcardId);
    }
}
