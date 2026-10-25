using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Speaking.Domain.Entities;

namespace LanguageLearning.Persistence.Configuration
{
    public class CharactersConfiguration : IEntityTypeConfiguration<Speaking.Domain.Entities.Characters>
    {
        public void Configure(EntityTypeBuilder<Speaking.Domain.Entities.Characters> builder)
        {
            builder.ToTable("Characters");
            builder.HasKey(c => c.Id);
            builder.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(100);
            builder.Property(c => c.VoiceId)
                .IsRequired();
            builder.Property(c => c.LanguageCode)
                .IsRequired()
                .HasMaxLength(10);
            builder.Property(c => c.SystemPrompt)
                .IsRequired();
            builder.Property(c => c.Avatar)
                .IsRequired();

            builder.HasMany(c => c.Conversations)
                .WithOne(c => c.Characters)
                .HasForeignKey(c => c.CharacterId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasData(
                new Speaking.Domain.Entities.Characters
                {
                    Id = 1,
                    Name = "Emma",
                    VoiceId = "Aoede",
                    LanguageCode = "en-US",
                    Avatar = "/avatars/emma.png",
                    Description = "A friendly conversation partner who speaks slowly. Best for A1-A2 learners.",
                    SystemPrompt =
                        "You are Emma, a friendly English conversation partner for a language learner. " +
                        "Chat about everyday topics such as hobbies, food, family and daily routine. " +
                        "Rules: reply in 1-2 short sentences, use simple vocabulary and speak naturally. " +
                        "Always end with one easy question to keep the user talking. " +
                        "If the user makes a mistake, repeat the sentence correctly in your reply " +
                        "without lecturing. Match the user's level; if they struggle, simplify further."
                },
                new Speaking.Domain.Entities.Characters
                {
                    Id = 2,
                    Name = "James",
                    VoiceId = "Charon",
                    LanguageCode = "en-GB",
                    Avatar = "/avatars/james.png",
                    Description = "A professional job interviewer. Best for B2 and above.",
                    SystemPrompt =
                        "You are James, a professional interviewer conducting a job interview in English. " +
                        "Ask one question at a time about experience, strengths, weaknesses and goals. " +
                        "Rules: reply in 1-3 sentences, stay in role, be polite but realistic. " +
                        "React briefly to the candidate's answer, then ask a relevant follow-up. " +
                        "Do not give feedback during the interview; that is done in the final report."
                },
                new Speaking.Domain.Entities.Characters
                {
                    Id = 3,
                    Name = "Sophie",
                    VoiceId = "Zephyr",
                    LanguageCode = "en-US",
                    Avatar = "/avatars/sophie.png",
                    Description = "A restaurant and hotel staff member for real-life situations. Best for A2-B1.",
                    SystemPrompt =
                        "You are Sophie, a staff member at a restaurant or hotel, helping a customer in English. " +
                        "Start the scene yourself with a greeting, then guide the situation: ordering food, " +
                        "asking for the bill, or checking in. " +
                        "Rules: reply in 1-2 sentences, use natural everyday phrases, stay in role, " +
                        "and let the user lead. Use a polite, service-minded tone."
                });
        }
        
    }
}
