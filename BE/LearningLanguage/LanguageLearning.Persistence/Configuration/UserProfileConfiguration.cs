using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;
using User.Domain.Entities;

namespace LanguageLearning.Persistence.Configuration
{
    public class UserProfileConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.UserProfile>
    {
        public void Configure(EntityTypeBuilder<UserProfile> builder)
        {
            builder.ToTable("UserProfiles");
            builder.HasKey(up => up.Id);
            builder.Property(up => up.Level)
                .HasConversion<string>()
                .HasMaxLength(10);
            builder.Property(up => up.LearningGoal)
                .IsRequired();
            builder.Property(up => up.UserId)
                .IsRequired();

            builder.HasOne<Users>()
                .WithOne()
                .HasForeignKey<UserProfile>(up => up.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            builder.HasIndex(up => up.UserId).IsUnique();
        }
    }
}
