using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace LanguageLearning.Persistence.Configuration
{
    public class SharePermissionConfiguration : IEntityTypeConfiguration<Flashcard.Domain.Entities.SharePermission>
    {
        public void Configure(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<Flashcard.Domain.Entities.SharePermission> builder)
        {
            builder.ToTable("SharePermission");
            builder.HasKey(sp => sp.SharePermissionId);
            builder.Property(sp => sp.PermissionName).IsRequired().HasMaxLength(100);

            builder.HasData(
                new Flashcard.Domain.Entities.SharePermission { SharePermissionId = 1, PermissionName = "Viewer" },
                new Flashcard.Domain.Entities.SharePermission { SharePermissionId = 2, PermissionName = "Writer" },
                new Flashcard.Domain.Entities.SharePermission { SharePermissionId = 3, PermissionName = "Admin" });
        }
    }
}
