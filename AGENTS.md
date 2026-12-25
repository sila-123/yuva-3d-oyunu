# AGENTS.md — Sıcak Yuva 3D & ASP.NET Core Clean Architecture Rehberi

Bu dosya, **Çankırı Karatekin Üniversitesi "Yapay Zeka Destekli Uygulama Geliştirme Ödevi"** kapsamında geliştirilen **Sıcak Yuva 3D (Açık Dünya Yaşam & Kelime Avı)** projesinin mimarisini, derleme/çalıştırma komutlarını ve çoklu ajan orkestrasyonunu tanımlar.

---

## 1. Proje Durumu ve Dizin Yapısı

> **Durum Notu:** Önceki `yuva-oyunu/` klasöründeki çalışan 3D oyun istemcisi `frontend/` klasörüne taşınmış; `backend/YuvaGame.sln` Clean Architecture çözümü, EF Core migration'ları, Seed Data, JWT/Identity API, Swagger, Postman koleksiyonu (`docs/api-collection.json`) ve xUnit testleri oluşturulmuştur.

```text
Antigravityproje/
├── AGENTS.md                        # Ana proje rehberi ve çoklu ajan orkestrasyonu
├── .gitignore                       # bin/, obj/, .vs/, node_modules/, *.db, *.sqlite hariç
├── LICENSE                          # MIT Lisansı
├── .config/dotnet-tools.json        # Yerel dotnet-ef aracı bildirimi
├── docs/
│   └── api-collection.json          # Postman v2.1 API koleksiyonu
├── assets/                          # Statik medya ve tasarım varlıkları
├── frontend/                        # 3D Web Oyunu (Three.js + Vanilla JS + Responsive UI)
│   ├── index.html
│   ├── css/style.css
│   └── js/                          # audio, auth, data, words_en, state, world3d, vb.
├── backend/                         # ASP.NET Core Web API Çözümü (YuvaGame.sln)
│   ├── src/
│   │   ├── Yuva.Domain/             # Domain Katmanı
│   │   ├── Yuva.Application/        # Application Katmanı
│   │   ├── Yuva.Infrastructure/     # Infrastructure Katmanı (EF Core, Identity, Migrations, Seed)
│   │   └── Yuva.Presentation/       # Presentation (Web API, Swagger, appsettings.example.json)
│   └── tests/
│       ├── Yuva.UnitTests/          # Domain & Application xUnit birim testleri
│       └── Yuva.IntegrationTests/   # WebApplicationFactory xUnit entegrasyon testleri
└── .agent/
    ├── agents/                      # Uzman ajan tanımları
    ├── skills/                      # Tekrar kullanılabilir uzmanlık becerileri (SKILL.md)
    └── rules/                       # Zorunlu kodlama, veritabanı, güvenlik ve UI kuralları
```

---

## 2. Clean Architecture Katmanları

Bağımlılık yönü daima içe doğrudur (**Dependency Inversion**): `Presentation -> Application <- Infrastructure` ve `Application -> Domain`.

| Katman | Sorumluluk Alanı | Yasaklar / Sınırlar |
| :--- | :--- | :--- |
| **Domain** (`Yuva.Domain`) | Çekirdek varlıklar (Entities), Value Object'ler, Enum'lar (`CefrLevel`, `GameLanguage` vb.), Domain istisnaları ve çekirdek kurallar. | Hiçbir dış paket (EF Core, ASP.NET Core, JSON kütüphanesi vb.) içeremez; diğer katmanlara bağımlı olamaz. |
| **Application** (`Yuva.Application`) | İş akışları (Use Cases / Services), Request/Response **DTO**'ları, doğrulama kuralları (Validation), arayüzler (`IRepository`, `IAuthService`, `IGameStateService`). | Veritabanı sağlayıcısına, HTTP bağlamına veya `Infrastructure` sınıflarına doğrudan referans veremez. |
| **Infrastructure** (`Yuva.Infrastructure`) | EF Core `AppDbContext`, ASP.NET Core Identity (`ApplicationUser`), Fluent API konfigürasyonları, Migration'lar, Repository implementasyonları, JWT token üretimi. | İş mantığını (`Application`) veya HTTP endpoint'lerini barındırmaz; `Application` arayüzlerini uygular. |
| **Presentation** (`Yuva.Presentation`) | ASP.NET Core Web API Controller'ları (`/api/auth/*`, `/api/game/state`), Global Exception Middleware, CORS, JWT Auth yapılandırması, Swagger ve DI kaydı. | Domain/Identity entity'lerini doğrudan JSON olarak döndüremez; yalnızca DTO kabul eder ve döndürür. |

---

## 3. Derleme, Çalıştırma ve Migration Komutları

### Backend (ASP.NET Core / .NET CLI)

> Ortamda `.NET SDK 10.0` ve yerel `.config/dotnet-tools.json` üzerinden `dotnet-ef` aracı kuruludur. Çalıştırmadan önce `Jwt:Key` için `user-secrets` ayarlayın:

```powershell
# Geliştirme ortamı gizli JWT anahtarı tanımlama (en az 32 karakter)
dotnet user-secrets init --project backend/src/Yuva.Presentation
dotnet user-secrets set "Jwt:Key" "<en-az-32-karakterli-gizli-anahtar>" --project backend/src/Yuva.Presentation

# Bağımlılıkları geri yükle ve çözümü derle
dotnet restore backend/YuvaGame.sln
dotnet build backend/YuvaGame.sln

# Birim ve entegrasyon testlerini çalıştır
dotnet test backend/YuvaGame.sln

# Web API projesini çalıştır (Swagger: /swagger, Sağlık kontrolü: /health)
dotnet run --project backend/src/Yuva.Presentation

# EF Core Migration ekleme ve veritabanını güncelleme
dotnet dotnet-ef migrations add <MigrationAdi> --project backend/src/Yuva.Infrastructure --startup-project backend/src/Yuva.Presentation --output-dir Persistence/Migrations
dotnet dotnet-ef database update --project backend/src/Yuva.Infrastructure --startup-project backend/src/Yuva.Presentation
```

### Frontend (3D Oyun İstemcisi)

`frontend/` klasörü herhangi bir statik HTTP sunucusu üzerinden doğrudan çalıştırılabilir:

```powershell
# Node.js ile statik sunum
npx serve frontend -l 5500

# Alternatif (Python HTTP sunucusu)
python -m http.server 5500 -d frontend
```

Frontend'deki `js/auth.js` dosyası `window.YUVA_API_BASE_URL` veya `localStorage.getItem('yuva_api_base_url')` tanımlı olduğunda `/api/auth/register`, `/api/auth/login` ve `Authorization: Bearer <token>` ile `/api/game/state` uç noktalarına bağlanır; backend kapalıyken `localStorage` yedek modu ile sorunsuz çalışmaya devam eder.

---

## 4. Çoklu Ajan Orkestrasyonu

Tüm geliştirme görevleri `.agent/agents/` altındaki uzman ajanlar arasında koordineli biçimde yürütülür:

1. **`orkestrator-ajan`** (`.agent/agents/orkestrator-ajan.md`):
   - Yönetici ajandır. Gelen isteği analiz eder, Clean Architecture ve ödev kapsamına göre alt görevlere ayırır.
   - Görevi `backend-mimari-ajan` ve/veya `arayuz-entegre-ajan` uzmanlarına dağıtır.
   - Her backend, Identity, DTO, CORS veya API değişikliği sonrasında **`guvenlik-denetci-ajan`** ile salt okunur denetim zorunlu kılar.
2. **`backend-mimari-ajan`** (`.agent/agents/backend-mimari-ajan.md`):
   - ASP.NET Core, Clean Architecture katmanları, EF Core `DbContext`, Fluent API konfigürasyonları, Migration ve backend testlerinden sorumludur.
3. **`guvenlik-denetci-ajan`** (`.agent/agents/guvenlik-denetci-ajan.md`):
   - **Salt okunur (Read-Only)** denetçi ajandır; hiçbir dosyayı değiştirmez.
   - DTO sızıntılarını, Identity/JWT yapılandırmasını, CORS whitelist kurallarını, yetki kontrollerini ve gizli anahtar güvenliğini denetleyip raporlar.
4. **`arayuz-entegre-ajan`** (`.agent/agents/arayuz-entegre-ajan.md`):
   - `frontend/` içindeki Three.js 3D sahneleri, `js/auth.js` ve `js/state.js` API entegrasyonu, hata yönetimi ve mobil/responsive uyumluluktan sorumludur.

### Zorunlu Referanslar

- **Beceriler (`.agent/skills/*/SKILL.md`):** `katmanli-mimari`, `guvenlik-ve-identity`, `veritabani-ve-migration`, `oyun-api-entegrasyon`, `temiz-kod-ve-test`
- **Kurallar (`.agent/rules/*.md`):** `kodlama-standartlari.md`, `veritabani-kurallari.md`, `guvenlik-ve-dto-kurallari.md`, `hata-yonetimi-kurallari.md`, `ui-ve-responsive-kurallari.md`
