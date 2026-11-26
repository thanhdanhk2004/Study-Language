
namespace Flashcard.Domain.IRepositories
{
    public interface IFlashcardsetRepository
    {
        Task<Flashcard.Domain.Entities.FlashcardSet> GetFlashcardSetAsync(int flashcardSetId, int UserId);
        Task<List<Flashcard.Domain.Entities.FlashcardSet>> GetListFlashcardSetsAsync(int userId, int pageNumber, int pageSize);
        Task<int> getCountFlashcardSetsUser(int userId);
        Task<int> CreateFlashcardSetAsync(Flashcard.Domain.Entities.FlashcardSet flashcardSet);
        Task<bool> UpdateFlashcardSetAsync(Flashcard.Domain.Entities.FlashcardSet flashcardSet);
        Task<bool> DeleteFlashcardSetAsync(int flashcardSetId);
        Task<List<int>> GetLanguageIdsAsync(IReadOnlyCollection<int> flashcardSetIds);
        /// <summary>Number of flashcards per set id, in one query. Sets without cards are absent from the result.</summary>
        Task<Dictionary<int, int>> CountFlashcardsBySetAsync(IReadOnlyCollection<int> flashcardSetIds);
        /// <summary>
        /// Saves <paramref name="newSet"/> together with copies of every flashcard of the source sets
        /// (in the order of <paramref name="sourceSetIds"/>, then by flashcard id) in a single save, so it is all-or-nothing.
        /// Source sets and their flashcards are left untouched; progress is not copied.
        /// </summary>
        Task<int> CreateMergedFlashcardSetAsync(Flashcard.Domain.Entities.FlashcardSet newSet, IReadOnlyList<int> sourceSetIds);
    }
}
