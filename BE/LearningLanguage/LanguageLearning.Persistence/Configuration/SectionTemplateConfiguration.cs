using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class SectionTemplateConfiguration : IEntityTypeConfiguration<SectionTemplate>
    {
        public void Configure(EntityTypeBuilder<SectionTemplate> builder)
        {
            builder.ToTable("SectionTemplates");
            builder.HasKey(st => st.Id);
            builder.Property(st => st.Name).IsRequired();
            builder.Property(st => st.Position).IsRequired();
            builder.Property(st => st.QuestionCount).IsRequired();
            builder.Property(st => st.UserID).IsRequired();

            builder.HasOne(st => st.ExamTemplates)
                .WithMany(et => et.SectionTemplates)
                .HasForeignKey(st => st.ExamTemplateID);
        }
    }
}
