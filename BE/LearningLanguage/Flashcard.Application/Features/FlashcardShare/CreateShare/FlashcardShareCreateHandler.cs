using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardShare.CreateShare
{
    public class FlashcardShareCreateHandler : IRequestHandler<FlashcardShareCreateCommand, ResultBase<bool>>
    {
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public FlashcardShareCreateHandler(IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }
        public Task<ResultBase<bool>> Handle(FlashcardShareCreateCommand request, CancellationToken cancellationToken)
        {
            if(request.FlashcardSetID <= 0)
            {
                return Task.FromResult(ResultBase<bool>.Failure(new Error("Invalid flashcard set ID")));
            }

            if(string.IsNullOrEmpty(request.ShareWithEmail))
            {
                return Task.FromResult(ResultBase<bool>.Failure(new Error("Invalid email address")));
            }
            
            string resultCheckEmail = _flashcardSetShareRepository.CheckEmailExistsAsync(request.ShareWithEmail).Result;
            if (!string.IsNullOrEmpty(resultCheckEmail))
            {
                return Task.FromResult(ResultBase<bool>.Failure(new Error($"The following emails do not exist: {resultCheckEmail}")));
            }
            var result = _flashcardSetShareRepository.ShareFlashcardSetAsync(request.FlashcardSetID, request.ShareWithEmail, request.Message, request.PermissionID);
            return Task.FromResult(ResultBase<bool>.Success(true));
        }
    }
}
