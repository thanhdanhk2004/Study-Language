using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Speaking.Domain.IRepositories;
using Speaking.Domain.Services;
using Speaking.Infractructure.Options;
using Speaking.Infractructure.Repositories;
using Speaking.Infractructure.Services;

namespace Speaking.Infractructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddSpeakingInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<GeminiOptions>(configuration.GetSection("Gemini"));
            services.Configure<GroqOptions>(configuration.GetSection("Groq"));
            services.Configure<AzureSpeechOptions>(configuration.GetSection("AzureSpeech"));

            services.AddTransient<RetryHandler>();
            services.AddHttpClient<IAiChatService, GeminiChatService>().AddHttpMessageHandler<RetryHandler>();
            services.AddHttpClient<ITextToSpeechService, AzureTtsService>().AddHttpMessageHandler<RetryHandler>();
            // Groq receives a one-shot audio stream, so it cannot be replayed by RetryHandler.
            services.AddHttpClient<ISpeechToTextService, GroqSpeechToTextService>();

            services.AddScoped<ICharacterRepository, CharacterRepository>();
            services.AddScoped<ISpeakingLanguageRepository, SpeakingLanguageRepository>();
            services.AddScoped<IConversationRepository, ConversationRepository>();
            return services;
        }
    }
}
