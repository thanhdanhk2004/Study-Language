using Identity.Domain.Repositories;
using Identity.Infractructure.Repositories;
using Identity.Infractructure.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Identity.Infractructure
{
    public static class DepedencyInjection
    {
        public static IServiceCollection AddIdentityInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<IAccountRepositories, AccountRepositories>();
            services.AddScoped<IPasswordHash, PasswordHashService>();
            services.AddScoped<IRefreshTokenRepositories, RefreshTokenRepositories>();
            services.AddScoped<IRoleRepositories, RoleRepositories>();
            services.AddScoped<IRefreshToken, RefreshToken>();
            services.AddScoped<IJwtService, JwtService>();
            return services;
        }
    }
}
