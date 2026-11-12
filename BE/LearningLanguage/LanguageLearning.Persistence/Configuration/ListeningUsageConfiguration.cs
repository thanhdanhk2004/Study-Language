using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ListeningUsageConfiguration : IEntityTypeConfiguration<Listening.Domain.Enitites.ListeningUsage>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Listening.Domain.Enitites.ListeningUsage> builder)
        {
            builder.ToTable("ListeningUsages");
            builder.HasKey(e => e.UsageId);
            builder.Property(e => e.UserId).IsRequired();
            builder.Property(e => e.Date).HasDefaultValueSql("SYSUTCDATETIME()");
            builder.Property(e => e.TotalFile).IsRequired();

        }
    }
}
