using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.IRepositories
{
    public interface IExamTemplatesRepository
    {
        Task<List<ExamTemplates>> GetAllExamTemplatesAsync();
        Task<ExamTemplates> GetExamTemplateByIdAsync(int id);
        Task<ExamTemplates> CreateExamTemplateAsync(ExamTemplates examTemplate);
        Task<ExamTemplates> UpdateExamTemplateAsync(ExamTemplates examTemplate);
        Task<bool> DeleteExamTemplateAsync(int id);
    }
}
