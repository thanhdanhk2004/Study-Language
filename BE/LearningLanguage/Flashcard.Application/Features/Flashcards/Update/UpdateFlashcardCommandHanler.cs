using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;

namespace Flashcard.Application.Features.Flashcards.Update
{
    public class UpdateFlashcardCommandHandler : IRequestHandler<UpdateFlashcardCommand, Result>
    {
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly IFlashcardsetRepository _flashcardsetRepository;
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public UpdateFlashcardCommandHandler(IFlashcardRepository flashcardRepository, IFlashcardsetRepository flashcardsetRepository, IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardRepository = flashcardRepository;
            _flashcardsetRepository = flashcardsetRepository;
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }

        public async Task<Result> Handle(UpdateFlashcardCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request == null)
                {
                    return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", "Request is null")));
                }
                var flashcard = await _flashcardRepository.GetFlashcardAsync(request.FlashcardId);
                if (flashcard == null)
                {
                    return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", "Flashcard not found")));
                }
                if (!await Common.FlashcardAccess.CanEditAsync(_flashcardsetRepository, _flashcardSetShareRepository, flashcard.FlashcardSetId, request.UserId))
                {
                    return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", "You do not have permission to edit this flashcard")));
                }

                flashcard.Vobcabulary = request.Vobcabulary;
                flashcard.Mean = request.Meaning;
                flashcard.Example = request.Example;
                flashcard.Image = request.Image;
                flashcard.UpdatedDate = DateTime.UtcNow;
                flashcard.StatusFlashcard = request.Status == "published" ? Domain.Enums.StatusFlashcard.Published : Domain.Enums.StatusFlashcard.Draft;

                bool result = await _flashcardRepository.UpdateFlashcardAsync(flashcard);

                if (!result)
                {
                    return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", "Update flashcard failed")));
                }
                return (Result.Success("Update flashcard successfully"));
            }
            catch (Exception ex)
            {
                return (Result.Failure(new Error("UpdateFlashcardCommandHandler.Handle", ex.Message)));
            }
        }
    }
}
