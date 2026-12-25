---
name: guvenlik-ve-identity
description: >-
  ASP.NET Core Identity, JWT Bearer kimlik doğrulama, CORS politikası, DTO
  sınırları ve kullanıcı veri izolasyonu kurulumu veya denetimi yapılırken
  kullanılır.
---

# Güvenlik ve Identity Becerisi

Bu beceri, **Sıcak Yuva 3D** Web API'sinde kullanıcı kimlik doğrulama, yetkilendirme, DTO güvenliği ve CORS yapılandırmasını güvenli standartlara göre uygulamak için kullanılır.

## Uygulama Adımları

1. **ASP.NET Core Identity Yapılandırması:**
   - `ApplicationUser : IdentityUser` sınıfını `Infrastructure` katmanında tanımla.
   - Güçlü şifre politikası uygula (minimum uzunluk, benzersiz e-posta zorunluluğu, başarısız giriş kilitleme / `Lockout`).
   - Kullanıcı kayıt ve giriş işlemlerini yalnızca `RegisterRequestDto` / `LoginRequestDto` ve `AuthResponseDto` üzerinden yürüt; `ApplicationUser` nesnesini asla API dışına döndürme.
2. **JWT Bearer Kimlik Doğrulama:**
   - `Jwt:Key`, `Jwt:Issuer`, `Jwt:Audience` değerlerini `IConfiguration` üzerinden oku; kaynak kodda veya git'e giren `appsettings.json` dosyasında gerçek gizli anahtar saklama (geliştirmede `dotnet user-secrets` veya ortam değişkeni kullan).
   - `TokenValidationParameters` içinde `ValidateIssuer = true`, `ValidateAudience = true`, `ValidateLifetime = true`, `ValidateIssuerSigningKey = true` ve `ClockSkew = TimeSpan.Zero` (veya düşük tolerans) ayarla.
3. **Kullanıcı İzolasyonu (IDOR Önleme):**
   - Oyun durumu endpoint'lerini (`GET/PUT /api/game/state`) `[Authorize]` ile koru.
   - İşlem yapılan kullanıcının ID'sini **asla** request body veya route parametresinden güvenerek alma; yalnızca sunucu tarafındaki `ClaimsPrincipal` (`ClaimTypes.NameIdentifier`) üzerinden `ICurrentUserService` ile oku.
4. **CORS Politikası:**
   - Frontend kökenlerini (`appsettings` veya ortam yapılandırması üzerinden `Cors:AllowedOrigins`) açık whitelist ile tanımla.
   - `AllowAnyOrigin()` ile `AllowCredentials()` birleşimini kesinlikle kullanma.
5. **Doğrulama (Validation) ve Hata Yanıtları:**
   - Gelen tüm DTO'larda uzunluk, format (e-posta vb.) ve aralık doğrulamalarını uygula.
   - Hatalarda iç sistem detayı veya stack trace paylaşma.

## Doğrulama

- Yetkisiz (`Authorization` başlığı olmadan) `/api/game/state` isteğinin `401 Unauthorized` döndürdüğünü test et.
- `AuthResponseDto` yanıtında `PasswordHash`, `SecurityStamp` veya iç Identity alanlarının bulunmadığını kontrol et.
- CORS ön kontrol (`OPTIONS`) isteğinin yalnızca izin verilen frontend origin'ine izin verdiğini doğrula.
