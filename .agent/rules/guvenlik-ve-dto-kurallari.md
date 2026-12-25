---
description: ASP.NET Core Identity, JWT, DTO sınırı, CORS politikası, secret güvenliği ve XSS önleme kuralları.
---

# Güvenlik ve DTO Kuralları

1. **Entity Dışarı Sızdırma Yasağı (DTO Zorunluluğu):**
   - Hiçbir API endpoint'i `Domain` varlıklarını veya `IdentityUser` (`ApplicationUser`) nesnelerini doğrudan parametre olarak alamaz ya da HTTP yanıtı olarak döndüremez.
   - Tüm giriş ve çıkışlar `Application` katmanında tanımlı açık `RequestDto` ve `ResponseDto` sınıfları üzerinden yapılır.
2. **Kimlik Doğrulama ve Yetkilendirme:**
   - Kayıt (`/api/auth/register`) ve giriş (`/api/auth/login`) dışındaki tüm oyun durumu uç noktaları `[Authorize]` ile korunmalıdır.
   - İşlem yapan kullanıcının kimliği hiçbir zaman istemciden gelen `userId` alanına güvenilerek belirlenmez; yalnızca doğrulanmış JWT içindeki `ClaimTypes.NameIdentifier` (veya `sub`) claim'inden sunucu tarafında okunur.
3. **CORS ve Secret Yönetimi:**
   - CORS politikasında `AllowAnyOrigin()` ile `AllowCredentials()` birlikte kullanılamaz; yalnızca yapılandırılmış güvenilir frontend origin'lerine izin verilir.
   - JWT imzalama anahtarları (`Jwt:Key`), veritabanı parolaları veya API gizli anahtarları kaynak kodda ya da Git'e eklenen yapılandırma dosyalarında sabit (hardcoded) tutulamaz; `dotnet user-secrets` veya ortam değişkenleri kullanılır.
4. **Girdi Doğrulama ve Frontend XSS Koruması:**
   - Tüm `RequestDto` sınıfları DataAnnotations veya FluentValidation ile doğrulanır (uzunluk, format, pozitif sayı sınırları).
   - Frontend (`frontend/` / `yuva-oyunu/`) tarafında kullanıcıdan gelen metinler (kullanıcı adı, e-posta, kelime tahmini vb.) DOM'a yazılırken `innerHTML` yerine `textContent` kullanılmalıdır.
