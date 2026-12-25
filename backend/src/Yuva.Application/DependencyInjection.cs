using Microsoft.Extensions.DependencyInjection;
using Yuva.Application.Common.Interfaces;
using Yuva.Application.Services;

namespace Yuva.Application;

/// <summary>
/// Application katmanı bağımlılık kayıtlarını yapılandırır.
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IGameStateService, GameStateService>();
        services.AddScoped<IVocabularyService, VocabularyService>();
        return services;
    }
}
