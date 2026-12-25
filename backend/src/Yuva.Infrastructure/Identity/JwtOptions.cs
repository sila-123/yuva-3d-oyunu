namespace Yuva.Infrastructure.Identity;

/// <summary>
/// Yapılandırma dosyasından veya user-secrets'tan okunan JWT imzalama ayarları.
/// </summary>
public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "YuvaGameApi";
    public string Audience { get; set; } = "YuvaGameClient";
    public string Key { get; set; } = string.Empty;
    public int ExpirationMinutes { get; set; } = 120;
}
