using Flashcard.Domain.Entities;
using Identity.Domain.Entities;
using Identity.Infractructure.Configuration;
using LanguageLearning.Persistence.Configuration;
using Microsoft.EntityFrameworkCore;
using PracticeTest.Domain.Entities;
using SharedKernel.Entities;
using User.Domain.Entities;

namespace LanguageLearning.Persistence.Persistence
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
        public AppDbContext() { }

        public virtual DbSet<Users> Users { get; set; }
        public virtual DbSet<Account> Accounts { get; set; }
        public virtual DbSet<RefreshToken> RefreshTokens { get; set; }
        public virtual DbSet<Role> Roles { get; set; }
        public virtual DbSet<Permission> Permissions { get; set; }
        public virtual DbSet<PermissionRole> PermissionRoles { get; set; }
        public virtual DbSet<AccountRole> AccountRoles { get; set; }
        public virtual DbSet<Language> Languages { get; set; }
        public virtual DbSet<FlashcardSet> FlashcardSets { get; set; }
        public virtual DbSet<Flashcard.Domain.Entities.Flashcard> Flashcards { get; set; }
        public virtual DbSet<FlashcardProgress> FlashcardProgresses { get; set; }
        public virtual DbSet<Exams> Exams { get; set; }
        public virtual DbSet<ExamTemplates> ExamTemplates { get; set; }
        public virtual DbSet<MediaQuestion> MediaQuestions { get; set; }
        public virtual DbSet<Question> Questions { get; set; }
        public virtual DbSet<SectionTemplate> SectionTemplates { get; set; }
        public virtual DbSet<Speaking.Domain.Entities.Characters> Characters { get; set; }
        public virtual DbSet<Speaking.Domain.Entities.Conversations> Conversations { get; set; }
        public virtual DbSet<Speaking.Domain.Entities.Messages> Messages { get; set; }
        public virtual DbSet<Speaking.Domain.Entities.UserProfile> UserProfiles { get; set; }
        public virtual DbSet<Speaking.Domain.Entities.SpeakingLanguages> SpeakingLanguages { get; set; }
        public virtual DbSet<Speaking.Domain.Entities.CharacterVoices> CharacterVoices { get; set; }
        public virtual DbSet<FlashcardSetShare> FlashcardSetShares { get; set; }
        public virtual DbSet<SharePermission> SharePermissions { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new UserConfiguration());
            modelBuilder.ApplyConfiguration(new AccountConfiguration());
            modelBuilder.ApplyConfiguration(new AccountRoleConfiguration());
            modelBuilder.ApplyConfiguration(new RoleConfiguration());
            modelBuilder.ApplyConfiguration(new PermissionConfiguration());
            modelBuilder.ApplyConfiguration(new RolePermissionConfiguration());
            modelBuilder.ApplyConfiguration(new RefreshTokenConfiguration());
            modelBuilder.ApplyConfiguration(new LanguageConfiguration());
            modelBuilder.ApplyConfiguration(new FlashcardSetConfiguration());
            modelBuilder.ApplyConfiguration(new FlashcardConfiguration());
            modelBuilder.ApplyConfiguration(new FlashcardProgressConfiguration());
            modelBuilder.ApplyConfiguration(new ExamConfiguration());
            modelBuilder.ApplyConfiguration(new ExamTemplateConfiguration());
            modelBuilder.ApplyConfiguration(new QuestionConfiguration());
            modelBuilder.ApplyConfiguration(new MediaQuestionConfiguration());
            modelBuilder.ApplyConfiguration(new SectionTemplateConfiguration());
            modelBuilder.ApplyConfiguration(new CharactersConfiguration());
            modelBuilder.ApplyConfiguration(new ConversationsConfiguration());
            modelBuilder.ApplyConfiguration(new MessageConfiguration());
            modelBuilder.ApplyConfiguration(new UserProfileConfiguration());
            modelBuilder.ApplyConfiguration(new SpeakingLanguagesConfiguration());
            modelBuilder.ApplyConfiguration(new CharacterVoicesConfiguration());
            modelBuilder.ApplyConfiguration(new FlashcardSetShareConfiguration());
            modelBuilder.ApplyConfiguration(new SharePermissionConfiguration());
        }

    }
}
