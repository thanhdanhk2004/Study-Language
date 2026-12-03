using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class WritingTopicConfiguration:IEntityTypeConfiguration<Writing.Domain.Entities.WritingTopic>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Writing.Domain.Entities.WritingTopic> builder)
        {
            builder.ToTable("WritingTopics");
            builder.HasKey(x => x.TopicId);
            builder.Property(x => x.LevelId).IsRequired();
            builder.Property(x => x.TopicVietNamese).IsRequired().HasMaxLength(500);
            builder.Property(x => x.TopicEnglish).IsRequired().HasMaxLength(500);
        }

    }
}
