using Yuva.Application.DTOs.Auth;
using Yuva.Application.DTOs.GameState;
using Yuva.Application.DTOs.Vocabulary;
using Yuva.Domain.Entities;
using Yuva.Domain.Enums;

namespace Yuva.Application.Common.Interfaces;

/// <summary>
/// ASP.NET Core Identity ve oturum açma akışlarını yöneten uygulama servisi sözleşmesi.
/// </summary>
public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default);
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);
    Task<UserProfileSummaryDto> GetCurrentUserProfileAsync(string userId, CancellationToken cancellationToken = default);
}

/// <summary>
/// Kullanıcının oyun durumunu okuma, güncelleme ve sıfırlama servis sözleşmesi.
/// </summary>
public interface IGameStateService
{
    Task<GameStateResponseDto> GetStateAsync(string userId, CancellationToken cancellationToken = default);
    Task<GameStateResponseDto> SaveStateAsync(string userId, SaveGameStateRequestDto request, CancellationToken cancellationToken = default);
    Task<GameStateResponseDto> ResetStateAsync(string userId, CancellationToken cancellationToken = default);
}

/// <summary>
/// CEFR kelime kataloğu sorgulama servisi sözleşmesi.
/// </summary>
public interface IVocabularyService
{
    Task<IReadOnlyList<VocabularyWordDto>> GetWordsAsync(string? cefrTier, string? category, CancellationToken cancellationToken = default);
}

/// <summary>
/// Oyun profili kalıcılık repository arayüzü.
/// </summary>
public interface IGameProfileRepository
{
    Task<GameProfile?> GetByUserIdAsync(string userId, bool asNoTracking = false, CancellationToken cancellationToken = default);
    Task AddAsync(GameProfile profile, CancellationToken cancellationToken = default);
}

/// <summary>
/// Tohumlanmış kelime kataloğu repository arayüzü.
/// </summary>
public interface IVocabularyRepository
{
    Task<IReadOnlyList<VocabularyWord>> GetAllAsync(CefrTier? cefrTier = null, string? category = null, CancellationToken cancellationToken = default);
}

/// <summary>
/// JWT erişim belirteci (token) üreticisi arayüzü.
/// </summary>
public interface ITokenService
{
    (string Token, DateTime ExpiresAtUtc) GenerateAccessToken(string userId, string username, string email);
}

/// <summary>
/// İstek bağlamından kimliği doğrulanmış kullanıcı bilgilerini okuyan servis arayüzü.
/// </summary>
public interface ICurrentUserService
{
    string? UserId { get; }
    string? Username { get; }
    bool IsAuthenticated { get; }
}

/// <summary>
/// İş birimi (Unit of Work) işlem kaydetme arayüzü.
/// </summary>
public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
