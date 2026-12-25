using Microsoft.AspNetCore.Identity;

namespace Yuva.Infrastructure.Identity;

/// <summary>
/// ASP.NET Core Identity kullanıcı varlığı (yalnızca Infrastructure katmanında tutulur, API'den dışarı sızdırılmaz).
/// </summary>
public sealed class ApplicationUser : IdentityUser
{
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
