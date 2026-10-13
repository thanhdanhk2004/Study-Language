using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.IRepositories
{
    public interface IMediaQuestionRepository
    {
        Task<List<MediaQuestion>> GetAllMediaQuestionsAsync();
        Task<MediaQuestion> GetMediaQuestionByIdAsync(int id);
        Task<MediaQuestion> CreateMediaQuestionAsync(MediaQuestion mediaQuestion);
        Task<MediaQuestion> UpdateMediaQuestionAsync(MediaQuestion mediaQuestion);
        Task<bool> DeleteMediaQuestionAsync(int id);
    }
}
