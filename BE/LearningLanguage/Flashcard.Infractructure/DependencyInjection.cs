using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Text;

namespace Flashcard.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddFlashcardInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<Domain.IRepositories.IFlashcardsetRepository, Repositories.FlashcardSetRepository>();
            services.AddScoped<Domain.IRepositories.IFlashcardRepository, Repositories.FlashcardRepository>();
            return services;
        }
    }
}
