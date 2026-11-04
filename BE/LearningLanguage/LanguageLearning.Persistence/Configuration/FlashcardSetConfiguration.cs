using Flashcard.Domain.Entities;
using Flashcard.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class FlashcardSetConfiguration : IEntityTypeConfiguration<FlashcardSet>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<FlashcardSet> builder)
        {
            builder.ToTable("FlashcardSet");
            builder.HasKey(f => f.FlashcardSetId);
            builder.Property(f => f.FlashcardSetName).IsRequired().HasMaxLength(100);
            builder.Property(f => f.FlashcardSetDescription).IsRequired();
            builder.Property(f => f.CreatedDate).HasDefaultValueSql("SYSUTCDATETIME()");
            builder.Property(f => f.UpdatedDate).HasDefaultValueSql("SYSUTCDATETIME()");       
            builder.Property(f => f.UserId).IsRequired();
            builder.Property(f => f.LanguageID).IsRequired();
            builder.Property(f => f.StatusFlashcard).HasDefaultValue(StatusFlashcard.Draft);
        }
    }
}
