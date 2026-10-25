using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;

namespace LanguageLearning.Persistence.Configuration
{
    public class MessageConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.Messages>
    {
        
        public void Configure(EntityTypeBuilder<Messages> builder)
        {
            builder.ToTable("Messages");
            builder.HasKey(m => m.Id);
            builder.Property(m => m.Content)
                .IsRequired();
            builder.Property(m => m.Role)
                .HasConversion<string>()
                .HasMaxLength(20);
            builder.Property(m => m.CreatedAt).IsRequired();

            builder.HasOne(m => m.Conversations)
                .WithMany(c => c.Messages)
                .HasForeignKey(m => m.ConversationId)
                .OnDelete(DeleteBehavior.Cascade);
            builder.HasIndex(m => new { m.ConversationId, m.CreatedAt });
        }
    }
}
