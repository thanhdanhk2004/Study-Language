using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ConversationsConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.Conversations>
    {
        public void Configure(EntityTypeBuilder<Conversations> builder)
        {
            builder.ToTable("Conversations");
            builder.HasKey(c => c.Id);
            builder.Property(c => c.Summary)
                .IsRequired();
            builder.Property(c => c.Duration).IsRequired();
            builder.Property(c => c.StartAt).IsRequired();
            builder.Property(c => c.EndAt).IsRequired();
            builder.Property(c => c.UserId).IsRequired();

        }
    }
}
