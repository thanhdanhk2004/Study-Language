using Flashcard.Domain.Entities;
using Flashcard.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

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
            builder.Property(f => f.StatusFlashcard).HasDefaultValue(StatusFlashcard.Draft);
            builder.Property(f => f.CreatedDate).HasDefaultValueSql("SYSUTCDATETIME()");
            builder.Property(f => f.UpdatedDate).HasDefaultValueSql("SYSUTCDATETIME()");

            builder.HasOne(f => f.FlashcardSet)
                   .WithMany(fs => fs.Flashcards)
                   .HasForeignKey(f => f.FlashcardSetId)
                   .OnDelete(DeleteBehavior.Cascade);

            //Foreign key for FlashcardProgress (one progress row per user per flashcard)
            builder.HasMany(f => f.FlashcardProgresses)
                   .WithOne(fp => fp.Flashcard)
                   .HasForeignKey(fp => fp.FlashcardId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
