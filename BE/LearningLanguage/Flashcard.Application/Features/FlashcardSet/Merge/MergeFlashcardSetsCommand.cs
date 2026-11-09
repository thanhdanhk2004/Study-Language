using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.Merge
{
    /// <summary>
    /// Merges several flashcard sets into a brand-new set owned by <see cref="UserId"/>.
    /// The source sets are left untouched.
    /// </summary>
    public class MergeFlashcardSetsCommand : IRequest<ResultBase<int>>
    {
        /// <summary>Set from the token by the controller; never trusted from the request body.</summary>
        public int UserId { get; set; }
        public List<int> SourceSetIds { get; set; } = new();
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        /// <summary>
        /// Language of the new set. Optional when all source sets share one language;
        /// required when they differ.
        /// </summary>
        public int? Language { get; set; }
    }
}
