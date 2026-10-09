using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class QuestionConfiguration : IEntityTypeConfiguration<Question>
    {
        public void Configure(EntityTypeBuilder<Question> builder)
        {
            builder.ToTable("Question");
            builder.HasKey(q => q.Id);
            builder.Property(q => q.QuestionTitle).IsRequired();
            builder.Property(q => q.QuestionAnswer).IsRequired();
            builder.Property(q => q.Answer).IsRequired();

            builder.HasOne(q => q.SectionTemplate)
                .WithMany(q => q.Questions)
                .HasForeignKey(q => q.SectionTemplateID);
        }
    }
}
