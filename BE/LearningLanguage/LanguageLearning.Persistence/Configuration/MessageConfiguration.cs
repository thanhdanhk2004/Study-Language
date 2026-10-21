using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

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
            builder.Property(m => m.Role).IsRequired();
            builder.Property(m => m.CreateAt).IsRequired();

            builder.HasOne(m => m.Conversations)
                .WithMany(c => c.Messages)
                .HasForeignKey(m => m.ConversationId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
