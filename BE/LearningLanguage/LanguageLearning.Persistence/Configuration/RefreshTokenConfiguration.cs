using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Identity.Infractructure.Configuration
{
    public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
    {
        public void Configure(EntityTypeBuilder<RefreshToken> builder)
        {
            builder.ToTable("RefreshToken");
            builder.HasKey(rt => rt.RefreshTokenID);
            builder.Property(rt => rt.Token).IsRequired();
            builder.Property(rt => rt.Expires).IsRequired();
            builder.Property(rt => rt.RevokeToken).HasDefaultValue(DateTime.Now + TimeSpan.FromDays(30));

            builder.HasOne(rt => rt.Account)
                   .WithMany(a => a.RefreshTokens)
                   .HasForeignKey(rt => rt.AccountID)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
