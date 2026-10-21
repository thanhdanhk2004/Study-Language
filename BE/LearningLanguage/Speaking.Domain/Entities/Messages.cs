using System;
using System.Collections.Generic;
using System.Text;

namespace Speaking.Domain.Entities
{
    public class Messages
    {
        public int Id { get; set; }
        public string Content { get; set; }
        public string Role { get; set; }
        public DateTime CreateAt { get; set; }
        public int ConversationId { get; set; }
        public Conversations Conversations { get; set; }
    }
}
