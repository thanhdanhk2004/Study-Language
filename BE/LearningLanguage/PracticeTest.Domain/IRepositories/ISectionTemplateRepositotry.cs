using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Domain.IRepositories
{
    public interface ISectionTemplateRepositotry
    {
        Task<List<SectionTemplate>> GetAllSectionTemplatesAsync();
        Task<SectionTemplate> GetSectionTemplateByIdAsync(int id);
        Task<SectionTemplate> CreateSectionTemplateAsync(SectionTemplate sectionTemplate);
        Task<SectionTemplate> UpdateSectionTemplateAsync(SectionTemplate sectionTemplate);
        Task<bool> DeleteSectionTemplateAsync(int id);
    }
}
