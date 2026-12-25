---
name: katmanli-mimari
description: >-
  ASP.NET Core backend projesini Clean Architecture (Domain, Application,
  Infrastructure, Presentation) katmanlarına göre tasarlamak, proje
  referanslarını kurmak ve katman sınırlarını doğrulamak için kullanılır.
---

# Katmanlı Mimari (Clean Architecture) Becerisi

Bu beceri, **Sıcak Yuva 3D** backend uygulamasının **Domain**, **Application**, **Infrastructure** ve **Presentation** katmanlarına bölünmesi ve bağımlılık yönünün korunması için uygulanacak adımları tanımlar.

## Katman Yerleşimi ve Bağımlılık Kuralları

```text
Presentation  ──►  Application  ──►  Domain
                       ▲
Infrastructure ────────┘ (ve Domain)
```

1. **Domain (`Yuva.Domain`)**:
   - Yalnızca Entity'ler (`PlayerProfile`, `GameSave`, `WordProgress` vb.), Value Object'ler, Enum'lar (`CefrTier`, `GameLanguage`) ve Domain istisnaları yer alır.
   - Hiçbir NuGet paketi (EF Core, Identity, Newtonsoft/System.Text.Json vb.) veya proje referansı eklenmez.
2. **Application (`Yuva.Application`)**:
   - Sadece `Yuva.Domain` projesine referans verir.
   - Use Case / Application Service'ler, Request/Response DTO'lar, doğrulama kuralları ve soyut arayüzler (`IGameSaveRepository`, `IAuthService`, `ITokenService`, `ICurrentUserService`) bu katmanda tanımlanır.
   - Dependency Injection kaydı için `AddApplication()` uzantı metodu sağlanır.
3. **Infrastructure (`Yuva.Infrastructure`)**:
   - `Yuva.Application` (ve dolayısıyla `Yuva.Domain`) katmanına referans verir.
   - EF Core `AppDbContext`, ASP.NET Core Identity (`ApplicationUser`), Fluent API konfigürasyonları, Repository implementasyonları, JWT token üreticisi ve Migration dosyaları burada bulunur.
   - DI kaydı için `AddInfrastructure(IConfiguration)` uzantı metodu sağlanır.
4. **Presentation (`Yuva.Presentation`)**:
   - `Yuva.Application` ve yalnızca DI/Composition Root için `Yuva.Infrastructure` projelerine referans verir (Controller'lar `DbContext` veya Repository sınıflarını doğrudan enjekte etmez, `Application` servislerini kullanır).
   - Controller'lar, Global Exception Middleware, CORS, Authentication/Authorization ve `Program.cs` burada yer alır.

## Uygulama Adımları

1. Yeni bir özellik eklerken önce **Domain** varlık ve kurallarını tanımla.
2. Ardından **Application** katmanında DTO'ları, servis arayüzünü ve kullanım senaryosunu yaz.
3. Veri erişimi veya dış servis gereksinimlerini **Infrastructure** katmanında uygula.
4. Son olarak **Presentation** Controller'ında yalnızca DTO alıp DTO döndüren ince bir endpoint tanımla.

## Doğrulama

- `.csproj` dosyalarını kontrol et: `Yuva.Domain` içinde `<ProjectReference>` bulunmamalı; `Yuva.Application` yalnızca `Yuva.Domain`'e referans vermeli.
- Controller dosyalarında `using Microsoft.EntityFrameworkCore;` veya doğrudan `AppDbContext` enjeksiyonu olmadığından emin ol.
- `dotnet build backend/YuvaGame.sln` komutunun hatasız tamamlandığını doğrula.
