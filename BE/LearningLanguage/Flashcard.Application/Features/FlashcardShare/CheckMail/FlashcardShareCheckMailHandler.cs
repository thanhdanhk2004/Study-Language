using Flashcard.Application.Features.FlashcardShare.NewFolder;
using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardShare.CheckMail
{
    public class FlashcardShareCheckMailHandler : IRequestHandler<FlashcardShareCheckMailCommand, ResultBase<bool>>
    {
        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public FlashcardShareCheckMailHandler(IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }
        public Task<ResultBase<bool>> Handle(FlashcardShareCheckMailCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if(string.IsNullOrEmpty(request.emails))
                {
                    return Task.FromResult(ResultBase<bool>.Failure(new Error("Email list is empty")));
                }
                string resultCheckEmail = _flashcardSetShareRepository.CheckEmailExistsAsync(request.emails).Result;
                if(!string.IsNullOrEmpty(resultCheckEmail))
                {
                    return Task.FromResult(ResultBase<bool>.Failure(new Error($"The following emails do not exist: {resultCheckEmail}")));
                }
                return Task.FromResult(ResultBase<bool>.Success(true));
            }
            catch(Exception ex)
            {
                return Task.FromResult(ResultBase<bool>.Failure(new Error($"An error occurred while checking emails: {ex.Message}")));
            }
        }
    }
}
