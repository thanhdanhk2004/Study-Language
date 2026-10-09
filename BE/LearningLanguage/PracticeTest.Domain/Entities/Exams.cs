using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.Entities
{
    public class Exams
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Issuer { get; set; }
        public bool IsActive {  get; set; }
        public int LanguageId { get; set; }
        public List<ExamTemplates> examTemplates { get; set; }

    }
}
