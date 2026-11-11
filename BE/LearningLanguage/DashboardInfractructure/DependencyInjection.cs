using DashboardDomain.IRepositories;
using DashboardInfractructure.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Text;

namespace DashboardInfractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection DashboardInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddScoped<IDashboardRepositories, DashboardRepositories>();
            return services;
        }
    }
}
