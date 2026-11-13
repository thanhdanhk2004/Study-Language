using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ListeningExerciseConfiguration : IEntityTypeConfiguration<Listening.Domain.Enitites.ListeningExercise>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Listening.Domain.Enitites.ListeningExercise> builder)
        {
            builder.ToTable("ListeningExercises");
            builder.HasKey(e => e.ExerciseId);
            builder.Property(e => e.Title).IsRequired().HasMaxLength(500);
            builder.Property(e => e.FileHash).IsRequired().HasMaxLength(64);
            builder.HasIndex(e => e.FileHash);
            builder.Property(e => e.BlankRatio).IsRequired();
            builder.Property(e => e.CreatedAt).HasDefaultValueSql("SYSUTCDATETIME()");
            builder.Property(e => e.DurationSeconds).IsRequired();
            builder.Property(e => e.LanguageCode).IsRequired().HasMaxLength(10);
            builder.Property(e => e.AudioUrl).IsRequired();
        }
    }
}
