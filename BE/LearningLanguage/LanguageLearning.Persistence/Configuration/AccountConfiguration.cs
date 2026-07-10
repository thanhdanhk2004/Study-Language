using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LanguageLearning.Persistence.Configuration
{
    public class AccountConfiguration : IEntityTypeConfiguration<Account>
    {
        public void Configure(EntityTypeBuilder<Account> builder)
        {
            builder.ToTable("Account");
            builder.HasKey(a => a.AccountID);
            builder.Property(a => a.UserName).IsRequired().HasMaxLength(100);
            builder.Property(a => a.HasPassword).IsRequired().HasMaxLength(100);
            builder.Property(a => a.UserID).IsRequired();

            builder.HasOne<Account>()
                .WithOne()
                .HasForeignKey<Account>(a => a.UserID)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
