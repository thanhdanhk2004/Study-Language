using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.Entities
{
    public class MediaQuestion
    {
        public int MediaQuestionID { get; set; }
        public string Audio {  get; set; }
        public string Image { get; set; }
        public int QuestionID { get; set; }
        public Question Question { get; set; }
    }
}
