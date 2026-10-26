using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;

namespace LanguageLearning.Persistence.Configuration
{
    public class SpeakingLanguagesConfiguration : IEntityTypeConfiguration<SpeakingLanguages>
    {
        public void Configure(EntityTypeBuilder<SpeakingLanguages> builder)
        {
            builder.ToTable("SpeakingLanguages");
            builder.HasKey(l => l.Code);
            builder.Property(l => l.Code).HasMaxLength(10);
            builder.Property(l => l.Name)
                .IsRequired()
                .HasMaxLength(100);
            builder.Property(l => l.DisplayName)
                .IsRequired()
                .HasMaxLength(100);

            builder.HasData(
                new SpeakingLanguages { Code = "vi-VN", Name = "Vietnamese", DisplayName = "Tiếng Việt", DisplayOrder = 1 },
                new SpeakingLanguages { Code = "en-US", Name = "English", DisplayName = "Tiếng Anh", DisplayOrder = 2 },
                new SpeakingLanguages { Code = "zh-CN", Name = "Mandarin Chinese (Simplified Chinese characters)", DisplayName = "Tiếng Trung", DisplayOrder = 3 },
                new SpeakingLanguages { Code = "ja-JP", Name = "Japanese", DisplayName = "Tiếng Nhật", DisplayOrder = 4 });
        }
    }
}
