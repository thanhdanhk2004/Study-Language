using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Domain.Entities
{
    public class WritingParagrapUsage
    {
        public int UsageId { get; set; }
        public int UserId { get; set; }
        public DateOnly Date { get; set; }
        public int Count { get; set; }
    }
}
