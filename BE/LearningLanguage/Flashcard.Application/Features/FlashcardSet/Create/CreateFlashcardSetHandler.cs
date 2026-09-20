using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;


namespace Flashcard.Application.Features.FlashcardSet.Create
{
    public class CreateFlashcardSetHandler : IRequestHandler<CreateFlashcarSetCommand, ResultBase<int>>
    {
        private readonly IFlashcardsetRepository _flashcardSetRepository;
        public CreateFlashcardSetHandler(IFlashcardsetRepository flashcardSetRepository)
        {
            _flashcardSetRepository = flashcardSetRepository;
        }

        public async Task<ResultBase<int>> Handle(CreateFlashcarSetCommand request, CancellationToken cancellationToken)
        {
            var flashcardSet = new Flashcard.Domain.Entities.FlashcardSet
            {
                FlashcardSetName = request.Name,
                FlashcardSetDescription = request.Description,
                LanguageID = request.Language,
                UserId = request.UserID,
            };
            int result = await _flashcardSetRepository.CreateFlashcardSetAsync(flashcardSet);
            return result > 0
                    ? ResultBase<int>.Success(flashcardSet.FlashcardSetId)
                    : ResultBase<int>.Failure(new Error("Failed to create flashcard set."));
        }
    }
}
