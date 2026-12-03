using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Domain.Entities
{
    public class WritingSubmission
    {
        public int SubmissionId { get; set; }
        public int UserId { get; set; }
        public string Language { get; set; }
        public string Content { get; set; }
        public double Score { get; set; }
        public string Feedback { get; set; }
        public DateTime SubmissionDate { get; set; }
        public int WritingTopicId { get; set; }
        public WritingTopic WritingTopic { get; set; }
    }
}
