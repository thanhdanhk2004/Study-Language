using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;
using User.Domain.Entities;

namespace LanguageLearning.Persistence.Configuration
{
    public class ConversationsConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.Conversations>
    {
        public void Configure(EntityTypeBuilder<Conversations> builder)
        {
            builder.ToTable("Conversations");
            builder.HasKey(c => c.Id);
            builder.Property(c => c.Topic).HasMaxLength(200);
            builder.Property(c => c.Status)
                .HasConversion<string>()
                .HasMaxLength(20);
            builder.Property(c => c.StartAt).IsRequired();
            builder.Property(c => c.UserId).IsRequired();
            builder.Property(c => c.LanguageCode)
                .IsRequired()
                .HasMaxLength(10);

            builder.HasOne<Users>()
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            builder.HasOne(c => c.SpeakingLanguages)
                .WithMany()
                .HasForeignKey(c => c.LanguageCode)
                .OnDelete(DeleteBehavior.Restrict);
            builder.HasIndex(c => new { c.UserId, c.StartAt });
        }
    }
}
