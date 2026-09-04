using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Application.Features.FlashcardSet.GetList
{
    public class GetListFlashcardSetResponse
    {
        public int FlashcardSetId { get; set; }
        public string FlashcardSetName { get; set; }
        public string FlashcardSetDescription { get; set; }
    }
}
