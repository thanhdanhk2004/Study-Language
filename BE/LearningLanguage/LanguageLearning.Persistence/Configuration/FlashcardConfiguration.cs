using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using Flashcard.Domain.Entities;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Flashcard.Domain.Enums;

namespace LanguageLearning.Persistence.Configuration
{
    public class FlashcardConfiguration : IEntityTypeConfiguration<Flashcard.Domain.Entities.Flashcard>
    {
        public void Configure(EntityTypeBuilder<Flashcard.Domain.Entities.Flashcard> builder)
        {
            builder.ToTable("Flashcard");
            builder.HasKey(f => f.FlashcardId);
            builder.Property(f => f.Vobcabulary).IsRequired();
            builder.Property(f => f.Mean).IsRequired();
            builder.Property(f => f.Image).HasMaxLength(255);
            builder.Property(f => f.Transcription).HasMaxLength(255);
            builder.Property(f => f.StatusFlashcard).HasDefaultValue(StatusFlashcard.Draft);
            builder.Property(f => f.CreatedDate).HasDefaultValueSql("NOW()");
            builder.Property(f => f.UpdatedDate).HasDefaultValueSql("NOW()");

            builder.HasOne(f => f.FlashcardSet)
                   .WithMany(fs => fs.Flashcards)
                   .HasForeignKey(f => f.FlashcardSetId)
                   .OnDelete(DeleteBehavior.Cascade);

            //Foreign key for UserFlashcardProgress
            builder.HasOne(f => f.UserFlashcardProgress)
                   .WithOne(fp => fp.Flashcard)
                   .HasForeignKey<FlashcardProgress>(fp => fp.FlashcardId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
