using Yuva.Domain.Enums;

namespace Yuva.Application.DTOs.Auth;

/// <summary>
/// Yeni kullanıcı kaydı için istemciden alınan istek modeli.
/// </summary>
public sealed class RegisterRequestDto
{
    [System.ComponentModel.DataAnnotations.Required(ErrorMessage = "Kullanıcı adı zorunludur.")]
    [System.ComponentModel.DataAnnotations.StringLength(40, MinimumLength = 3, ErrorMessage = "Kullanıcı adı 3 ile 40 karakter arasında olmalıdır.")]
    public string Username { get; set; } = string.Empty;

    [System.ComponentModel.DataAnnotations.Required(ErrorMessage = "E-posta adresi zorunludur.")]
    [System.ComponentModel.DataAnnotations.EmailAddress(ErrorMessage = "Lütfen geçerli bir e-posta adresi girin.")]
    [System.ComponentModel.DataAnnotations.StringLength(120, ErrorMessage = "E-posta adresi en fazla 120 karakter olabilir.")]
    public string Email { get; set; } = string.Empty;

    [System.ComponentModel.DataAnnotations.Required(ErrorMessage = "Şifre zorunludur.")]
    [System.ComponentModel.DataAnnotations.StringLength(100, MinimumLength = 8, ErrorMessage = "Şifre en az 8 karakter olmalıdır.")]
    public string Password { get; set; } = string.Empty;
}
