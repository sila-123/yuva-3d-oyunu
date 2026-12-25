namespace Yuva.Application.DTOs.Auth;

/// <summary>
/// Başarılı kimlik doğrulama sonrasında istemciye döndürülen güvenli yanıt DTO'su.
/// </summary>
public sealed record AuthResponseDto(
    string UserId,
    string Username,
    string Email,
    string Token,
    DateTime ExpiresAtUtc);

/// <summary>
/// Oturum açmış kullanıcının özet profil ve oyun ilerleme bilgisi.
/// </summary>
public sealed record UserProfileSummaryDto(
    string UserId,
    string Username,
    string Email,
    int Level,
    string CefrTier,
    int Gold,
    int Day,
    int MasteredWordsCount);
