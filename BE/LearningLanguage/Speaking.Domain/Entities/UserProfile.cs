using System;
using System.Collections.Generic;
using System.Text;

namespace Speaking.Domain.Entities
{
    public class UserProfile
    {
        public int Id { get; set; }
        public string Level { get; set; }
        public string LearningGoal { get; set; }
        public int UserID { get; set; }
    }
}
