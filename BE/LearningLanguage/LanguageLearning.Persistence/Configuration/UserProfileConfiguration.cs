using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class UserProfileConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.UserProfile>
    {
        public void Configure(EntityTypeBuilder<UserProfile> builder)
        {
            builder.ToTable("UserProfiles");
            builder.HasKey(up => up.Id);
            builder.Property(up => up.Level)
                .IsRequired()
                .HasMaxLength(50);
            builder.Property(up => up.LearningGoal)
                .IsRequired();
            builder.Property(up => up.UserID)
                .IsRequired();


        }
    }
}
