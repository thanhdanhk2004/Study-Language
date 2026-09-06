using Microsoft.Extensions.DependencyInjection;
using SharedKernel.IRepositories;
using SharedKernel.Repositories;

namespace LanguageLearning.Persistence
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddLanguageDependency(this IServiceCollection services)
        {
            services.AddScoped<ILanguageRepository, LanguageRepository>();
            return services;
        }
    }
}
