using Flashcard.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.Flashcards.GetList
{
    public class GetListResponseCommand
    {
        public int FlashcardSetId { get; set; }
        public int FlashcardId { get; set; }
        public string Vobcabulary { get; set; } = string.Empty;
        public string Meaning { get; set; } = string.Empty;
        public string Example { get; set; } = string.Empty;
        public string Image { get; set; } = string.Empty;
        public bool IsLearned { get; set; }
        public bool IsStared { get; set; }
    }
}
