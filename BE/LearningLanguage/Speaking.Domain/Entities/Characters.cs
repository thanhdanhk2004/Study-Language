using System;
using System.Collections.Generic;
using System.Text;

namespace Speaking.Domain.Entities
{
    public class Characters
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string VoiceID { get; set; }
        public string Avatar { get; set; }
        public Conversations Conversations { get; set; }
    }
}
