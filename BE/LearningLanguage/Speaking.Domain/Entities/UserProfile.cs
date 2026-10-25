using Speaking.Domain.Enums;

namespace Speaking.Domain.Entities
{
    public class UserProfile
    {
        public int Id { get; set; }
        public CefrLevel Level { get; set; }
        public string LearningGoal { get; set; }
        public int UserId { get; set; }
    }
}
