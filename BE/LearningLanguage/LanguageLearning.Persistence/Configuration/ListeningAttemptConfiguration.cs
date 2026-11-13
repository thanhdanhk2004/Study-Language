using Listening.Domain.Enitites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class ListeningAttemptConfiguration : IEntityTypeConfiguration<Listening.Domain.Enitites.ListeningAttempt>
    {
        public void Configure(EntityTypeBuilder<ListeningAttempt> builder)
        {
            builder.ToTable("ListeningAttempts");
            builder.HasKey(e => e.AttemptId);
            builder.Property(e => e.UserId).IsRequired();
            builder.Property(e => e.Score).IsRequired();
            builder.Property(e => e.AttemptedFinishAt).HasDefaultValueSql("SYSUTCDATETIME()");
            builder.Property(e => e.TotalBlanks).IsRequired();

            builder.HasOne(e => e.ListeningExercise)
                .WithMany(e => e.ListeningAttempts)
                .HasForeignKey(e => e.ExerciseId)
                .OnDelete(DeleteBehavior.Cascade);

        }
    }
}
