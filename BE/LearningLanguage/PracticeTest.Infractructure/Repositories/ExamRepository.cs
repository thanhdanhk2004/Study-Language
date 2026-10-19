using LanguageLearning.Persistence.Persistence;
using PracticeTest.Domain.Entities;
using PracticeTest.Domain.IRepositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Infractructure.Repositories
{
    public class ExamRepository : IExamRepository
    {
        private readonly AppDbContext _context;

        public ExamRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<Exams> CreateExamAsync(Exams exam)
        {
            throw new NotImplementedException();
        }

        public Task<bool> DeleteExamAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<List<Exams>> GetAllExamsAsync()
        {
            throw new NotImplementedException();
        }

        public Task<Exams> GetExamByIdAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<Exams> UpdateExamAsync(Exams exam)
        {
            throw new NotImplementedException();
        }
    }
}
