using MediatR;
using SharedKernel.Result;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Create
{
    public class CreateFlashcardCommand : IRequest<Result>
    {
        public int FlashcardSetId { get; set; }
        public string Vobcabulary { get; set; } = string.Empty;
        public string Meaning { get; set; } = string.Empty;
        public string Example { get; set; } = string.Empty;
        public string Transcription { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
    }
}
