using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Writing.Domain.IRepositories;
using Writing.Domain.Services;
using Writing.Infratructure.Options;
using Writing.Infratructure.Repository;
using Writing.Infratructure.Services;

namespace Writing.Infratructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddWritingInfrastructure(
            this IServiceCollection services, IConfiguration configuration)
        {
            services.AddScoped<IWritingRepositories, WritingRepository>();
            services.AddScoped<IWritingPragraphRepository, WritingPragraphRepository>();

            services.Configure<WritingAiOptions>(configuration.GetSection("Gemini"));
            services.AddHttpClient<IWritingFeedbackService, GeminiWritingFeedbackService>();
            return services;
        }
    }
}
