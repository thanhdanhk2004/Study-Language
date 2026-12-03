using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class WritingParagrapUsageConfiguration:IEntityTypeConfiguration<Writing.Domain.Entities.WritingParagrapUsage>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Writing.Domain.Entities.WritingParagrapUsage> builder)
        {
            builder.ToTable("WritingUsages");
            builder.HasKey(x => x.UsageId);
            builder.HasIndex(x => new { x.UserId, x.Date }).IsUnique();
            builder.Property(x => x.Count).IsRequired();

        }
    
    }
}
