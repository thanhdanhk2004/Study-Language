using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.Create
{
    public class CreateFlashcardCommandHandler : IRequestHandler<CreateFlashcardCommand, ResultBase<int>>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly IFlashcardProgressRepository _flashcardProgressRepository;
        public CreateFlashcardCommandHandler(IFlashcardRepository flashcardRepository, IFlashcardProgressRepository flashcardProgressRepository)
        {
            _flashcardRepository = flashcardRepository;
            _flashcardProgressRepository = flashcardProgressRepository;
        }
        public async Task<ResultBase<int>> Handle(CreateFlashcardCommand request, CancellationToken cancellationToken)
        {
            if (request == null)
                return ResultBase<int>.Failure(new Error("Request is null"));

            Domain.Entities.Flashcard flashcard = new Domain.Entities.Flashcard
            {
                Vobcabulary = request.Vobcabulary,
                Mean = request.Meaning,
                Example = request.Example,
                Image = request.Image,
                FlashcardSetId = request.FlashcardSetId
            };
            int result = await _flashcardRepository.CreateFlashcardAsync(flashcard);
            if (result == 0)
                return ResultBase<int>.Failure(new Error("Failed to create flashcard"));
            Flashcard.Domain.Entities.FlashcardProgress flashcardProgress = new Flashcard.Domain.Entities.FlashcardProgress
            {
                FlashcardId = flashcard.FlashcardId,
                IsLearned = false,
                IsStared = false
            };
            bool progressResult = await _flashcardProgressRepository.CreateFlashcardProgressAsync(flashcardProgress);
            if (progressResult == false)
                return ResultBase<int>.Failure(new Error("Failed to create flashcard progress"));
            return ResultBase<int>.Success(result);
        }
    }
}
