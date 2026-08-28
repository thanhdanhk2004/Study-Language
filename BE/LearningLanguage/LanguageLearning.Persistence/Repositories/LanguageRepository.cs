using LanguageLearning.Persistence.Persistence;
using Microsoft.EntityFrameworkCore;
using SharedKernel.Entities;
using SharedKernel.IRepositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace SharedKernel.Repositories
{
    public class LanguageRepository : ILanguageRepository
    {
        private readonly AppDbContext _context;
        public LanguageRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<bool> CreateLanguage(Language language)
        {
            if(language == null) {
                throw new ArgumentNullException(nameof(language));
            }
            _context.Languages.Add(language);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteLanguage(int id)
        {
            var language = await _context.Languages.FirstOrDefaultAsync(l => l.LanguageID == id);
            if (language == null)
            {
                return false;
            }
            _context.Languages.Remove(language);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<Language>> GetAllLanguagesAsync()
        {
            return await _context.Languages.ToListAsync();
        }

        public async Task<Language> GetLanguageByIdAsync(int id)
        {
            return await _context.Languages.FirstOrDefaultAsync(l => l.LanguageID == id);
        }

        public async Task<bool> UpdateLanguage(Language language)
        {
            if (language == null)
                return false;
            
            _context.Languages.Update(language);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
