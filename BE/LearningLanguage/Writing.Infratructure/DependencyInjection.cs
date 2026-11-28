using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Writing.Domain.IRepositories;
using Writing.Infratructure.Repository;

namespace Writing.Infratructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddWritingInfrastructure(
            this IServiceCollection services, IConfiguration configuration)
        {
            services.AddScoped<IWritingRepositories, WritingRepository>();
            return services;
        }
    }
}
