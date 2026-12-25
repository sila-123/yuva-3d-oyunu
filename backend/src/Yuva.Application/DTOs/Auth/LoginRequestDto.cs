using System.ComponentModel.DataAnnotations;

namespace Yuva.Application.DTOs.Auth;

/// <summary>
/// Kullanıcı adı veya e-posta ile giriş isteği DTO'su.
/// </summary>
public sealed class LoginRequestDto : IValidatableObject
{
    [StringLength(120)]
    public string? Identifier { get; set; }

    [StringLength(40)]
    public string? Username { get; set; }

    [StringLength(120)]
    public string? Email { get; set; }

    [Required(ErrorMessage = "Şifre zorunludur.")]
    [StringLength(100, MinimumLength = 1, ErrorMessage = "Şifre boş olamaz.")]
    public string Password { get; set; } = string.Empty;

    public string ResolveIdentifier()
    {
        if (!string.IsNullOrWhiteSpace(Identifier)) return Identifier.Trim();
        if (!string.IsNullOrWhiteSpace(Email)) return Email.Trim();
        if (!string.IsNullOrWhiteSpace(Username)) return Username.Trim();
        return string.Empty;
    }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(ResolveIdentifier()))
        {
            yield return new ValidationResult(
                "Kullanıcı adı veya e-posta alanı zorunludur.",
                [nameof(Identifier)]);
        }
    }
}
