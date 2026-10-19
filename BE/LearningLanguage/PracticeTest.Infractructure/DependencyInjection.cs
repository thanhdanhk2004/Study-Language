using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Text;

namespace PracticeTest.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection PracticeTestInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<Domain.IRepositories.IExamRepository, Repositories.ExamRepository>();
            services.AddScoped<Domain.IRepositories.IQuestionRepository, Repositories.QuestionRepository>();
            services.AddScoped<Domain.IRepositories.IExamTemplatesRepository, Repositories.ExamTemplateRepository>();
            services.AddScoped<Domain.IRepositories.IMediaQuestionRepository, Repositories.MediaQuestionRepository>();
            services.AddScoped<Domain.IRepositories.ISectionTemplateRepositotry, Repositories.SectionTemplateRepository>();
            return services;
        }
    }
}
