using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.Entities
{
    public class SectionTemplate
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int Position {  get; set; }
        public int QuestionCount {  get; set; }
        public ExamTemplates ExamTemplates { get; set; }
        public int ExamTemplateID { get; set; }
        public List<Question> Questions { get; set; }
        public int UserID { get; set; }

    }
}
