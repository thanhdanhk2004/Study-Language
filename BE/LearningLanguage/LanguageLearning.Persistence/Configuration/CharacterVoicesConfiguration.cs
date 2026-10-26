using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;

namespace LanguageLearning.Persistence.Configuration
{
    public class CharacterVoicesConfiguration : IEntityTypeConfiguration<CharacterVoices>
    {
        public void Configure(EntityTypeBuilder<CharacterVoices> builder)
        {
            builder.ToTable("CharacterVoices");
            builder.HasKey(v => new { v.CharacterId, v.LanguageCode });
            builder.Property(v => v.LanguageCode).HasMaxLength(10);
            builder.Property(v => v.VoiceName)
                .IsRequired()
                .HasMaxLength(100);

            builder.HasOne(v => v.Characters)
                .WithMany(c => c.Voices)
                .HasForeignKey(v => v.CharacterId)
                .OnDelete(DeleteBehavior.Cascade);
            builder.HasOne(v => v.SpeakingLanguages)
                .WithMany(l => l.CharacterVoices)
                .HasForeignKey(v => v.LanguageCode)
                .OnDelete(DeleteBehavior.Cascade);

            // Emma and Sophie are female, James is male. Vietnamese has only one neural voice per gender.
            builder.HasData(
                new CharacterVoices { CharacterId = 1, LanguageCode = "vi-VN", VoiceName = "vi-VN-HoaiMyNeural" },
                new CharacterVoices { CharacterId = 1, LanguageCode = "en-US", VoiceName = "en-US-JennyNeural" },
                new CharacterVoices { CharacterId = 1, LanguageCode = "zh-CN", VoiceName = "zh-CN-XiaoxiaoNeural" },
                new CharacterVoices { CharacterId = 1, LanguageCode = "ja-JP", VoiceName = "ja-JP-NanamiNeural" },
                new CharacterVoices { CharacterId = 2, LanguageCode = "vi-VN", VoiceName = "vi-VN-NamMinhNeural" },
                new CharacterVoices { CharacterId = 2, LanguageCode = "en-US", VoiceName = "en-GB-RyanNeural" },
                new CharacterVoices { CharacterId = 2, LanguageCode = "zh-CN", VoiceName = "zh-CN-YunxiNeural" },
                new CharacterVoices { CharacterId = 2, LanguageCode = "ja-JP", VoiceName = "ja-JP-KeitaNeural" },
                new CharacterVoices { CharacterId = 3, LanguageCode = "vi-VN", VoiceName = "vi-VN-HoaiMyNeural" },
                new CharacterVoices { CharacterId = 3, LanguageCode = "en-US", VoiceName = "en-US-AriaNeural" },
                new CharacterVoices { CharacterId = 3, LanguageCode = "zh-CN", VoiceName = "zh-CN-XiaoyiNeural" },
                new CharacterVoices { CharacterId = 3, LanguageCode = "ja-JP", VoiceName = "ja-JP-AoiNeural" });
        }
    }
}
