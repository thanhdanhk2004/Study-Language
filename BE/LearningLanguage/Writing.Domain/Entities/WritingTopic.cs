using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Domain.Entities
{
    public class WritingTopic
    {
        public int TopicId { get; set; }
        public int LevelId { get; set; }
        public string TopicVietNamese { get; set; }
        public string TopicEnglish { get; set; }
        public List<WritingSubmission> WritingSubmissions { get; set; }
    }
}
