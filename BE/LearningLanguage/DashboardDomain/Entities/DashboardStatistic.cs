using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardDomain.Entities
{
    public class DashboardStatistic
    {
        public int TotalFlashcards { get; set; }
        public int TotalFlashcardSets { get; set; }
        public int TotalFlashcardSetsStudied { get; set; }
        public int CurrentStreak { get; set; }
    }
}
