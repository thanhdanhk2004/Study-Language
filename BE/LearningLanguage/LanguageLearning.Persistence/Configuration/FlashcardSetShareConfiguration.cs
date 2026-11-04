using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class FlashcardSetShareConfiguration:IEntityTypeConfiguration<Flashcard.Domain.Entities.FlashcardSetShare>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Flashcard.Domain.Entities.FlashcardSetShare> builder)
        {
            builder.ToTable("FlashcardSetShare");
            builder.HasKey(fss => fss.FlashcardSetShareId);
            builder.Property(fss => fss.UserId).IsRequired();
            builder.Property(fss => fss.Message).HasMaxLength(500);
            builder.Property(fss => fss.CreateDate).IsRequired().HasDefaultValueSql("SYSUTCDATETIME()");
            builder.HasIndex(fss => new { fss.FlashcardSetId, fss.UserId }).IsUnique();

            builder.HasOne(fss => fss.FlashcardSet)
                   .WithMany(fs => fs.FlashcardSetShares)
                   .HasForeignKey(fss => fss.FlashcardSetId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(fss => fss.SharePermission)
                   .WithMany(sp => sp.FlashcardSetShares)
                   .HasForeignKey(fss => fss.SharePermissionId)
                   .OnDelete(DeleteBehavior.Restrict);
        }
    }
}   
