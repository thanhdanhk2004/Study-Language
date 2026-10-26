using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.Entities
{
    public class FlashcardProgress
    {
        public int UserFlashcardProgressId { get; set; }
        public bool IsLearned { get; set; }
        public bool IsStared { get; set; }
        public int FlashcardId { get; set; }
        public int UserId { get; set; }
        public Flashcard Flashcard { get; set; }
    }
}
