using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ExamTemplateConfiguration : IEntityTypeConfiguration<ExamTemplates>
    {
        public void Configure(EntityTypeBuilder<ExamTemplates> builder)
        {
            builder.ToTable("ExampleTemplates");
            builder.HasKey(x => x.Id);
            builder.Property(x => x.Name).IsRequired();
            builder.Property(x => x.Code).IsRequired();
            builder.Property(x => x.Version).IsRequired();
            builder.Property(x => x.TotalDuration).IsRequired();
            builder.Property(x => x.UserID).IsRequired();

            builder.HasOne(x => x.Exam)
                .WithMany(e => e.examTemplates)
                .HasForeignKey(x => x.ExamID);
        }
    }
}
