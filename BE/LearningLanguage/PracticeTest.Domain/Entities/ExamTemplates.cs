using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.Entities
{
    public class ExamTemplates
    {
        public int Id { get; set; }
        public string Code {  get; set; }
        public string Name {  get; set; }
        public int Level {  get; set; }
        public string Version {  get; set; }
        public int TotalDuration {  get; set; }
        public int ExamID {  get; set; }
        public Exams Exam {  get; set; }
        public List<SectionTemplate> SectionTemplates { get; set; }

        public int UserID { get; set; }
    }

}
