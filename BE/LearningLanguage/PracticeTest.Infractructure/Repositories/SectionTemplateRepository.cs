using LanguageLearning.Persistence.Persistence;
using PracticeTest.Domain.Entities;
using PracticeTest.Domain.IRepositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Infractructure.Repositories
{
    public class SectionTemplateRepository : ISectionTemplateRepositotry
    {
        private readonly AppDbContext _context;
        public SectionTemplateRepository(AppDbContext context)
        {
            _context = context;
        }

        public Task<SectionTemplate> CreateSectionTemplateAsync(SectionTemplate sectionTemplate)
        {
            throw new NotImplementedException();
        }

        public Task<bool> DeleteSectionTemplateAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<List<SectionTemplate>> GetAllSectionTemplatesAsync()
        {
            throw new NotImplementedException();
        }

        public Task<SectionTemplate> GetSectionTemplateByIdAsync(int id)
        {
            throw new NotImplementedException();
        }

        public Task<SectionTemplate> UpdateSectionTemplateAsync(SectionTemplate sectionTemplate)
        {
            throw new NotImplementedException();
        }
    }
}
