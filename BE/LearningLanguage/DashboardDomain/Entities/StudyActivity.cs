using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardDomain.Entities
{
    public class StudyActivity
    {
        public int StudyActivityId { get; set; }
        public int UserId { get; set; }
        public DateTime Date { get; set; } = DateTime.Now;
        public int TotalFlashcards { get; set; }

    }
}
