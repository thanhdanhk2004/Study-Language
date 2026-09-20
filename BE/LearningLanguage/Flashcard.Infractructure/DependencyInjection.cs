using Microsoft.Extensions.DependencyInjection;

namespace Flashcard.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddFlashcardInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<Domain.IRepositories.IFlashcardsetRepository, Repositories.FlashcardSetRepository>();
            services.AddScoped<Domain.IRepositories.IFlashcardRepository, Repositories.FlashcardRepository>();
            services.AddScoped<Domain.IRepositories.IFlashcardProgressRepository, Repositories.FlashcardProgressRepository>();
            return services;
        }
    }
}
