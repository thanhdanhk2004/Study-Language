using LanguageLearning.Persistence.Persistence;
using PracticeTest.Domain.Entities;
using PracticeTest.Domain.IRepositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Infractructure.Repositories
{
    public class ExamTemplateRepository : IExamTemplatesRepository
    {
        private readonly AppDbContext _context;

        public ExamTemplateRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<ExamTemplates> CreateExamTemplateAsync(ExamTemplates examTemplate)
        {
            throw new NotImplementedException();
        }

        public Task<bool> DeleteExamTemplateAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<List<ExamTemplates>> GetAllExamTemplatesAsync()
        {
            throw new NotImplementedException();
        }

        public Task<ExamTemplates> GetExamTemplateByIdAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<ExamTemplates> UpdateExamTemplateAsync(ExamTemplates examTemplate)
        {
            throw new NotImplementedException();
        }
    }
}
