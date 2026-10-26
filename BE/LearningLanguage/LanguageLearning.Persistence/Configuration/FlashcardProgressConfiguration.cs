using Flashcard.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class FlashcardProgressConfiguration : IEntityTypeConfiguration<FlashcardProgress>
    {
        public void Configure(EntityTypeBuilder<FlashcardProgress> builder)
        {
            builder.ToTable("FlashcardProgress");
            builder.HasKey(fp => fp.UserFlashcardProgressId);
            builder.Property(fp => fp.IsLearned).HasDefaultValue(false);
            builder.Property(fp => fp.IsStared).HasDefaultValue(false);
            builder.Property(fp => fp.UserId).IsRequired();
            builder.HasIndex(fp => new { fp.FlashcardId, fp.UserId }).IsUnique();

        }
    }
}
