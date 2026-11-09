using Flashcard.Domain.IRepositories;
using Flashcard.Domain.Models;

namespace Flashcard.Application.Common
{
    /// <summary>
    /// Centralises "who may touch this flashcard set" so every handler applies the same rule:
    /// the owner can do everything, a user the set is shared with can view it, and a
    /// Writer/Admin share can also edit its flashcards.
    /// </summary>
    public static class FlashcardAccess
    {
        public static async Task<bool> IsOwnerAsync(
            IFlashcardsetRepository flashcardSets, int flashcardSetId, int userId)
        {
            if (flashcardSetId <= 0 || userId <= 0)
                return false;
            return await flashcardSets.GetFlashcardSetAsync(flashcardSetId, userId) != null;
        }

        public static async Task<bool> CanViewAsync(
            IFlashcardsetRepository flashcardSets, IFlashcardSetShareRepository shares,
            int flashcardSetId, int userId)
        {
            if (await IsOwnerAsync(flashcardSets, flashcardSetId, userId))
                return true;
            if (flashcardSetId <= 0 || userId <= 0)
                return false;
            return await shares.GetFlashcardSetShareAsync(flashcardSetId, userId) != null;
        }

        public static async Task<bool> CanEditAsync(
            IFlashcardsetRepository flashcardSets, IFlashcardSetShareRepository shares,
            int flashcardSetId, int userId)
        {
            if (await IsOwnerAsync(flashcardSets, flashcardSetId, userId))
                return true;
            if (flashcardSetId <= 0 || userId <= 0)
                return false;
            var share = await shares.GetFlashcardSetShareAsync(flashcardSetId, userId);
            return share != null && share.SharePermissionId >= SharePermissionIds.Writer;
        }
    }
}
