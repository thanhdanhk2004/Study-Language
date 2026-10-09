using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ExamConfiguration : IEntityTypeConfiguration<Exams>
    {
        public void Configure(EntityTypeBuilder<Exams> builder)
        {
            builder.ToTable("Exams");
            builder.HasKey(e  => e.Id);
            builder.Property(e => e.Name).IsRequired();
            builder.Property(e => e.IsActive).HasDefaultValue(true);
            builder.Property(e => e.LanguageId).IsRequired();
        }
    }
}
