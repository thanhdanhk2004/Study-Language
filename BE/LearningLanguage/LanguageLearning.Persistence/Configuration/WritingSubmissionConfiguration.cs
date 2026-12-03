using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class WritingSubmissionConfiguration : IEntityTypeConfiguration<Writing.Domain.Entities.WritingSubmission>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Writing.Domain.Entities.WritingSubmission> builder)
        {
            builder.ToTable("WritingSubmissions");
            builder.HasKey(x => x.SubmissionId);
            builder.Property(x => x.UserId).IsRequired();
            builder.Property(x => x.Language).IsRequired().HasMaxLength(100);
            builder.Property(x => x.Content).IsRequired();
            builder.Property(x => x.SubmissionDate).IsRequired();
            builder.Property(x => x.Score).IsRequired();
            builder.Property(x => x.Feedback).IsRequired();

            builder.HasOne(x => x.WritingTopic)
                .WithMany(x => x.WritingSubmissions)
                .HasForeignKey(x => x.WritingTopicId)
                .OnDelete(DeleteBehavior.Cascade);
        }

    }
}
