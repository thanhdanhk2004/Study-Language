using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.Entities
{
    public class Question
    {
        public int Id { get; set; }
        public string QuestionTitle { get; set; }
        public string QuestionAnswer {  get; set; }
        public string Answer {  get; set; }
        public int SectionTemplateID {  get; set; }
        public SectionTemplate SectionTemplate { get; set; }
        public List<MediaQuestion> MediaQuestions { get; set; }
    }
}
