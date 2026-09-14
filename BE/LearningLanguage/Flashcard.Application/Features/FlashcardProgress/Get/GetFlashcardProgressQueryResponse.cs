using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardProgress.Get
{
    public class GetFlashcardProgressQueryResponse
    {
        public int TotalFlashcards { get; set; }
        public int TotalLearnedFlashcards { get; set; }
        public int TotalUnlearnedFlashcards { get; set; }
        public int TotalStartedFlashcards { get; set; }
    }
}
