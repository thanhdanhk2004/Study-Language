using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class CharactersConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.Characters>
    {
        public void Configure(EntityTypeBuilder<Speaking.Domain.Entities.Characters> builder)
        {
            builder.ToTable("Characters");
            builder.HasKey(c => c.Id);
            builder.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(100);
            builder.Property(c => c.VoiceID)
                .IsRequired();
            builder.Property(c => c.Avatar)
                .IsRequired();

            builder.HasOne(c => c.Conversations)
                .WithOne(c => c.Characters)
                .HasForeignKey<Conversations>(c => c.CharacterId)
                .OnDelete(DeleteBehavior.Cascade);
        }
        
    }
}
