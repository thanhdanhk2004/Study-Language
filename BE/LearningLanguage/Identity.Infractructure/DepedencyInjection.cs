using Identity.Domain.Repositories;
using Identity.Infractructure.Repositories;
using Microsoft.Extensions.DependencyInjection;

namespace Identity.Infractructure
{
    public static class DepedencyInjection
    {
        public static IServiceCollection AddIdentityInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<IAccountRepositories, AccountRepositories>();
            return services;
        }
    }
}
