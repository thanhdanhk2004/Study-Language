using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Domain.Entities
{
    public class SharePermission
    {
        public int SharePermissionId { get; set; }
        public string PermissionName { get; set; }
        public List<FlashcardSetShare> FlashcardSetShares { get; set; }
    }
}
