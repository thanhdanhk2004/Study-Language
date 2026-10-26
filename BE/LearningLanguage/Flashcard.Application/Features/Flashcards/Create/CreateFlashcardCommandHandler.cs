using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.Create
{
    public class CreateFlashcardCommandHandler : IRequestHandler<CreateFlashcardCommand, ResultBase<int>>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        public CreateFlashcardCommandHandler(IFlashcardRepository flashcardRepository)
        {
            _flashcardRepository = flashcardRepository;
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
            // Progress is per user and created on first learn/star (see UpdateFlashcardProgresHandler).
            return ResultBase<int>.Success(result);
        }
    }
}
