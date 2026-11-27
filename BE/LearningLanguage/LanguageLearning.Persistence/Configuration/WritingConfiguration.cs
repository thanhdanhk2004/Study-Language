using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class WritingConfiguration : IEntityTypeConfiguration<Writing.Domain.Entities.Writing>
    {
        public void Configure(EntityTypeBuilder<Writing.Domain.Entities.Writing> builder)
        {
            builder.ToTable("Writing");
            builder.HasKey(x => x.WritingId);

            builder.Property(builder => builder.VietNamese).IsRequired();
            builder.Property(builder => builder.English).IsRequired();
            builder.Property(builder => builder.Japanese).IsRequired();
            builder.Property(builder => builder.Chinese).IsRequired();
            builder.Property(builder => builder.LevelId).IsRequired();

        }
    }
}
