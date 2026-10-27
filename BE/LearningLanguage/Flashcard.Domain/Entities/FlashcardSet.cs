using Flashcard.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.Entities
{
    public class FlashcardSet
    {
        public int FlashcardSetId { get; set; }
        public string FlashcardSetName { get; set; }
        public string FlashcardSetDescription { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime UpdatedDate { get; set; }
        public int LanguageID { get; set; }
        public List<Flashcard> Flashcards { get; set; }
        public int UserId { get; set; }
        public StatusFlashcard StatusFlashcard { get; set; }
        public List<FlashcardSetShare> FlashcardSetShares { get; set; }

    }
}
