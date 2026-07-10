using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LanguageLearning.Persistence.Configuration
{
    public class AccountRoleConfiguration : IEntityTypeConfiguration<AccountRole>
    {
        public void Configure(EntityTypeBuilder<AccountRole> builder)
        {
            builder.ToTable("AccountRole");
            builder.HasKey(ar => new { ar.AccountID, ar.RoleID });
            builder.Property(ar => ar.AccountID).IsRequired();
            builder.Property(ar => ar.RoleID).IsRequired();

            builder.HasOne(ar => ar.Account)
                   .WithMany(a => a.AccountRoles)
                   .HasForeignKey(ar => ar.AccountID)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(ar => ar.Role)
                   .WithMany(r => r.AccountRoles)
                   .HasForeignKey(ar => ar.RoleID)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
