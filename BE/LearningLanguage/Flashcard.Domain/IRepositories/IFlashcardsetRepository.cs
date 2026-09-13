namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardsetRepository
    {
        Task<Flashcard.Domain.Entities.FlashcardSet> GetFlashcardSetAsync(int flashcardSetId);
        Task<List<Flashcard.Domain.Entities.FlashcardSet>> GetListFlashcardSetsAsync(int userId, int pageNumber, int pageSize);
        Task<int> getCountFlashcardSetsUser(int userId);
        Task<bool> CreateFlashcardSetAsync(Flashcard.Domain.Entities.FlashcardSet flashcardSet);
        Task<bool> UpdateFlashcardSetAsync(Flashcard.Domain.Entities.FlashcardSet flashcardSet);
        Task<bool> DeleteFlashcardSetAsync(int flashcardSetId);
    }
}
