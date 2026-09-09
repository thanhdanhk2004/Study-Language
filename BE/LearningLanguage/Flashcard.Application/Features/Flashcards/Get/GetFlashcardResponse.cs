using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.Get
{
    public class GetFlashcardResponse
    {
        public int FlashcardId { get; set; }
        public string Vobcabulary { get; set; } = string.Empty;
        public string Meaning { get; set; } = string.Empty;
        public string Example { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
    }
}
