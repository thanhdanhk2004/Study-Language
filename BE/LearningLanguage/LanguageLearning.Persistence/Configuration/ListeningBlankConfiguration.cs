using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ListeningBlankConfiguration : IEntityTypeConfiguration<Listening.Domain.Enitites.ListeningBlank>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Listening.Domain.Enitites.ListeningBlank> builder)
        {
            builder.ToTable("ListeningBlanks");
            builder.HasKey(e => e.BlankId);
            builder.Property(e => e.WordIndex).IsRequired();
            builder.Property(e => e.Answer).IsRequired();
            builder.HasIndex(e => new { e.SentenceId, e.WordIndex }).IsUnique();

            builder.HasOne(e => e.ListeningSentence)
                .WithMany(e => e.ListeningBlanks)
                .HasForeignKey(e => e.SentenceId)
                .OnDelete(DeleteBehavior.Cascade);  
        }
    }
}
