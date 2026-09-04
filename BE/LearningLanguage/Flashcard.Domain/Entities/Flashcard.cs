using Flashcard.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.Entities
{
    public class Flashcard
    {
        public int FlashcardId { get; set; }
        public string? Vobcabulary { get; set; }
        public string? Mean { get; set; }
        public string? Example { get; set; }
        public string? Image { get; set; }
        public string? transcription { get; set; }
        public int FlashcardSetId { get; set; }
        public FlashcardSet FlashcardSet { get; set; }
        public StatusFlashcard StatusFlashcard { get; set; }
    }
}
