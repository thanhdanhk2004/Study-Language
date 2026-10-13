using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.IRepositories
{
    public interface IExamRepository
    {
        Task<List<Exams>> GetAllExamsAsync();
        Task<Exams> GetExamByIdAsync(int id);
        Task<Exams> CreateExamAsync(Exams exam);
        Task<Exams> UpdateExamAsync(Exams exam);
        Task<bool> DeleteExamAsync(int id);
    }
}
