using Flashcard.Application.Features.FlashcardShare.Email;
using Flashcard.Infractructure.Email;
using Flashcard.Infractructure.Options;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Flashcard.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddFlashcardInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<EmailOptions>(configuration.GetSection("Email"));
            services.Configure<FrontendOptions>(configuration.GetSection("Frontend"));

            services.AddScoped<Domain.IRepositories.IFlashcardsetRepository, Repositories.FlashcardSetRepository>();
            services.AddScoped<Domain.IRepositories.IFlashcardRepository, Repositories.FlashcardRepository>();
            services.AddScoped<Domain.IRepositories.IFlashcardProgressRepository, Repositories.FlashcardProgressRepository>();
            services.AddScoped<Domain.IRepositories.IFlashcardSetShareRepository, Repositories.FlashcardSetShareRepository>();

            services.AddSingleton<Email.EmailChanelQueue>();
            services.AddSingleton<IEmailQueue>(sp => sp.GetRequiredService<EmailChanelQueue>());
            services.AddSingleton<IFrontendUrlProvider, FrontendUrlProvider>();
            services.AddHostedService<EmailSenderBackgroundService>();
            return services;
        }
    }
}
