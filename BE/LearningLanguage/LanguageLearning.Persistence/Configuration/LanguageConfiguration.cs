using Microsoft.EntityFrameworkCore;
using SharedKernel.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class LanguageConfiguration : IEntityTypeConfiguration<Language>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Language> builder)
        {
            builder.ToTable("Language");
            builder.HasKey(l => l.LanguageID);
            builder.Property(l => l.Name).IsRequired().HasMaxLength(100);
        }
    }
}
