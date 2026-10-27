using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.Entities
{
    public class FlashcardSetShare
    {
        public int FlashcardSetShareId { get; set; }
        public int UserId { get; set; }
        public DateTime CreateDate { get; set; }
        public string? Message { get; set; }
        public int FlashcardSetId { get; set; }
        public FlashcardSet FlashcardSet { get; set; }
        public int SharePermissionId { get; set; }
        public SharePermission SharePermission { get; set; }
    }
}
