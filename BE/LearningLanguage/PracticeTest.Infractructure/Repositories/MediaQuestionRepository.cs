using LanguageLearning.Persistence.Persistence;
using PracticeTest.Domain.Entities;
using PracticeTest.Domain.IRepositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Infractructure.Repositories
{
    public class MediaQuestionRepository : IMediaQuestionRepository
    {
        private readonly AppDbContext _context;

        public MediaQuestionRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<MediaQuestion> CreateMediaQuestionAsync(MediaQuestion mediaQuestion)
        {
            throw new NotImplementedException();
        }

        public Task<bool> DeleteMediaQuestionAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<List<MediaQuestion>> GetAllMediaQuestionsAsync()
        {
            throw new NotImplementedException();
        }

        public Task<MediaQuestion> GetMediaQuestionByIdAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<MediaQuestion> UpdateMediaQuestionAsync(MediaQuestion mediaQuestion)
        {
            throw new NotImplementedException();
        }
    }
}
