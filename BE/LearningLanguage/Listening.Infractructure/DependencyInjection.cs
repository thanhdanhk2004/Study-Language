using Listening.Domain.IRepositories;
using Listening.Domain.Services;
using Listening.Infractructure.Options;
using Listening.Infractructure.Repositories;
using Listening.Infractructure.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Listening.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddListeningInfrastructure(
            this IServiceCollection services, IConfiguration configuration, string contentRootPath)
        {
            // Dùng chung section "Groq" với module Speaking.
            services.Configure<GroqTranscriptionOptions>(configuration.GetSection("Groq"));
            services.Configure<AudioStorageOptions>(o => o.RootPath = Path.Combine(contentRootPath, "uploads", "listening"));

            // Phần lớn thời gian là upload file lên Groq (Whisper xử lý chỉ vài giây), nên cần timeout dài hơn
            // mặc định 100s khi đường truyền upload chậm.
            // Không dùng RetryHandler vì stream audio chỉ đọc được một lần.
            services.AddHttpClient<ITranscriptionService, GroqTranscriptionService>(c => c.Timeout = TimeSpan.FromMinutes(10));
            services.AddSingleton<IAudioStorage, LocalAudioStorage>();
            services.AddScoped<IListeningRepository, ListeningRepository>();
            return services;
        }
    }
}
