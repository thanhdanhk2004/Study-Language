using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PracticeTest.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class MediaQuestionConfiguration : IEntityTypeConfiguration<MediaQuestion>
    {
        public void Configure(EntityTypeBuilder<MediaQuestion> builder)
        {
            builder.ToTable("MediaQuesions");
            builder.HasKey(mq => mq.MediaQuestionID);

            builder.HasOne(mq => mq.Question)
                .WithMany(q => q.MediaQuestions)
                .HasForeignKey(mq => mq.QuestionID);
        }
    }
}
