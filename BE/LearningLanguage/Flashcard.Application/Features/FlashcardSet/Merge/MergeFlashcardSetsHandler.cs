using Flashcard.Application.Common;
using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.FlashcardSet.Merge
{
    public class MergeFlashcardSetsHandler : IRequestHandler<MergeFlashcardSetsCommand, ResultBase<int>>
    {
        private const int MinSources = 2;
        private const int MaxSources = 20;

        private readonly IFlashcardsetRepository _flashcardSetRepository;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;

        public MergeFlashcardSetsHandler(IFlashcardsetRepository flashcardSetRepository, IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }

        public async Task<ResultBase<int>> Handle(MergeFlashcardSetsCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.Name))
                    return ResultBase<int>.Failure(new Error("Name is required"));

                // Same set picked twice must not duplicate its cards.
                var sourceIds = request.SourceSetIds.Where(id => id > 0).Distinct().ToList();
                if (sourceIds.Count < MinSources)
                    return ResultBase<int>.Failure(new Error($"Select at least {MinSources} different flashcard sets to merge"));
                if (sourceIds.Count > MaxSources)
                    return ResultBase<int>.Failure(new Error($"You can merge at most {MaxSources} flashcard sets at once"));

                // Viewing rights are enough: the cards are copied into a set the user owns.
                foreach (var id in sourceIds)
                {
                    if (!await FlashcardAccess.CanViewAsync(_flashcardSetRepository, _flashcardSetShareRepository, id, request.UserId))
                    {
                        // Same message for "missing" and "no access" so set ids are not revealed.
                        return ResultBase<int>.Failure(new Error($"Flashcard set {id} not found"));
                    }
                }

                int languageId;
                if (request.Language.HasValue)
                {
                    languageId = request.Language.Value;
                }
                else
                {
                    var languages = await _flashcardSetRepository.GetLanguageIdsAsync(sourceIds);
                    if (languages.Count != 1)
                        return ResultBase<int>.Failure(new Error("The selected sets use different languages; please specify the language of the merged set"));
                    languageId = languages[0];
                }

                var newSet = new Domain.Entities.FlashcardSet
                {
                    FlashcardSetName = request.Name.Trim(),
                    FlashcardSetDescription = request.Description,
                    LanguageID = languageId,
                    UserId = request.UserId
                };

                int newSetId = await _flashcardSetRepository.CreateMergedFlashcardSetAsync(newSet, sourceIds);
                return newSetId > 0
                    ? ResultBase<int>.Success(newSetId)
                    : ResultBase<int>.Failure(new Error("Failed to merge flashcard sets"));
            }
            catch (Exception ex)
            {
                return ResultBase<int>.Failure(new Error("MergeFlashcardSetsHandler.Handle", ex.Message));
            }
        }
    }
}
