using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ListeningSentenceConfiguration:IEntityTypeConfiguration<Listening.Domain.Enitites.ListeningSentence>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Listening.Domain.Enitites.ListeningSentence> builder)
        {
            builder.ToTable("ListeningSentences");
            builder.HasKey(e => e.SentenceId);
            builder.Property(e => e.Text).IsRequired();
            builder.Property(e => e.OrderNo).IsRequired();
            builder.HasIndex(e => new { e.ExerciseId, e.OrderNo }).IsUnique();
            builder.Property(e => e.ExerciseId).IsRequired();

            builder.HasOne(e => e.ListeningExercise)
                .WithMany(e => e.ListeningSentences)
                .HasForeignKey(e => e.ExerciseId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    
    }
}
