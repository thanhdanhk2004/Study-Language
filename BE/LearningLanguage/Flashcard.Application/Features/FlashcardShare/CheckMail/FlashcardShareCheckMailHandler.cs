using Flashcard.Application.Features.FlashcardShare.NewFolder;
using Flashcard.Domain.IRepositories;
using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;
using System.Text.RegularExpressions;

namespace Flashcard.Application.Features.FlashcardShare.CheckMail
{
    public class FlashcardShareCheckMailHandler : IRequestHandler<FlashcardShareCheckMailCommand, ResultBase<bool>>
    {
        private const int MaxEmailLength = 100;
        private const int MaxEmailCount = 50;
        private static readonly Regex EmailRegex = new(
            @"^[^\s@]+@[^\s@]+\.[^\s@]+$", RegexOptions.Compiled | RegexOptions.CultureInvariant);

        private readonly IFlashcardSetShareRepository _flashcardSetShareRepository;
        public FlashcardShareCheckMailHandler(IFlashcardSetShareRepository flashcardSetShareRepository)
        {
            _flashcardSetShareRepository = flashcardSetShareRepository;
        }

        private static List<string> ParseAndValidate(string raw, out List<string> invalid)
        {
            var emails = raw.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries)
                .Select(e => e.Trim().ToLowerInvariant())
                .Where(e => e.Length > 0)
                .Distinct()
                .ToList();
            invalid = emails.Where(e => e.Length > MaxEmailLength || !EmailRegex.IsMatch(e)).ToList();
            return emails;
        }

        public Task<ResultBase<bool>> Handle(FlashcardShareCheckMailCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if(string.IsNullOrEmpty(request.emails))
                {
                    return Task.FromResult(ResultBase<bool>.Failure(new Error("Email list is empty")));
                }

                var emails = ParseAndValidate(request.emails, out var invalid);
                if (emails.Count == 0)
                {
                    return Task.FromResult(ResultBase<bool>.Failure(new Error("Email list is empty")));
                }
                if (emails.Count > MaxEmailCount)
                {
                    return Task.FromResult(ResultBase<bool>.Failure(new Error($"Too many emails (max {MaxEmailCount})")));
                }
                if (invalid.Count > 0)
                {
                    return Task.FromResult(ResultBase<bool>.Failure(new Error($"The following emails are invalid: {string.Join(",", invalid)}")));
                }

                string resultCheckEmail = _flashcardSetShareRepository.CheckEmailExistsAsync(string.Join(",", emails)).Result;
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
