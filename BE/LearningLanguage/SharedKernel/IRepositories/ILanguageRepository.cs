using SharedKernel.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace SharedKernel.IRepositories
{
    public interface ILanguageRepository
    {
        Task<List<Language>> GetAllLanguagesAsync();
        Task<Language> GetLanguageByIdAsync(int id);
        Task<bool> CreateLanguage(Language language);
        Task<bool> UpdateLanguage(Language language);
        Task<bool> DeleteLanguage(int id);
    }
}
