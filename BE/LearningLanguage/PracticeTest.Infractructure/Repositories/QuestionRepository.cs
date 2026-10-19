using LanguageLearning.Persistence.Persistence;
using PracticeTest.Domain.Entities;
using PracticeTest.Domain.IRepositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Infractructure.Repositories
{
    public class QuestionRepository : IQuestionRepository
    {
        private readonly AppDbContext _context;
        public QuestionRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<Question> CreateQuestionAsync(Question question)
        {
            throw new NotImplementedException();
        }

        public Task<bool> DeleteQuestionAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<List<Question>> GetAllQuestionsAsync()
        {
            throw new NotImplementedException();
        }

        public Task<Question> GetQuestionByIdAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<Question> UpdateQuestionAsync(Question question)
        {
            throw new NotImplementedException();
        }
    }
}
