using Microsoft.Extensions.DependencyInjection;
using User.Domain.Repositories;
using User.Infractructure.Repositories;

namespace User.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddUserInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<IUserRepositories, UserRepositories>();
            services.AddScoped<IProfileRepositories, ProfileRepositories>();

            return services;
        }
    }
}
