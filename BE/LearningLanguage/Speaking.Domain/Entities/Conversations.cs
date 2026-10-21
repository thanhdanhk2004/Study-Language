using System;
using System.Collections.Generic;
using System.Text;

namespace Speaking.Domain.Entities
{
    public class Conversations
    {
        public int Id { get; set; }
        public string Summary { get; set; }
        public int Duration { get; set; }
        public int CharacterId { get; set; }
        public Characters Characters { get; set; }
        public int UserId { get; set; }
        public DateTime StartAt { get; set; }
        public DateTime EndAt { get; set; }
        public List<Messages> Messages { get; set; }
    }
}
