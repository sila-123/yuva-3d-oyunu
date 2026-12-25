# Sıcak Yuva 3D — Açık Dünya Yaşam & Kelime Avı

> **Canlı Demo Linki (Frontend):** `[Deploy Sonrası Eklenecek — ör. https://sicak-yuva-3d.vercel.app]`  
> **Canlı API / Swagger Linki:** `[Deploy Sonrası Eklenecek — ör. https://yuva-api.azurewebsites.net/swagger]`  
> **Demo Video (60–90 sn):** `[Video Linki Eklenecek — ör. https://youtu.be/...]`

---

## 1. Proje Özeti

**Sıcak Yuva 3D**, Çankırı Karatekin Üniversitesi **"Yapay Zeka Destekli Uygulama Geliştirme Ödevi"** kapsamında geliştirilmiş; Three.js tabanlı tam ekran 3D açık dünya keşif, kelime öğrenme (Türkçe & İngilizce **CEFR A1–B2**), bahçecilik, kasaba yapı inşaatı ve iç mekan dekorasyonunu **ASP.NET Core Clean Architecture Web API** altyapısıyla birleştiren tam yığın (full-stack) web oyunudur.

Oyuncular 2 katlı evin içinde ve kapalı dolaplarında gizli nesneleri bularak kelime hazinesini geliştirir, bahçede 6 parselde ürün yetiştirip satış tezgahında satar, kasaba arsalarında yapı inşa edip geliştirir ve tüm oyun durumunu JWT kimlik doğrulamasıyla kalıcı veritabanına senkronize eder.

---

## 2. Temel Özellikler

- **3D Açık Dünya & 1./3. Şahıs Kamera (`frontend/`):** Three.js ile 2 katlı ev, bahçe, çarşı ve kasaba arsaları; omuz (3. şahıs) ve gözünden (1. şahıs) kamera geçişi (`V`), hızlı ışınlanma menüsü ve serbest iç dekorasyon editörü.
- **CEFR A1–B2 Çift Dilli Kelime Avı:** Türkçe ve İngilizce (`🌐 TR / EN`) oyun modu, Web Speech API sesli telaffuz, ipucu sistemi ve benzersiz kelime takibi.
- **Bahçe, Çarşı & Yapı Sihirbazı:** 6 bahçe parseli, müşteri siparişleri, dinamik pazar çarpanları, günlük görevler/alışveriş listesi ve 3 kasaba arsasında bina türü/cam/kapı/plan özelleştirmesi.
- **Çift Modlu Oturum ve Veri Kalıcılığı (`js/auth.js`):** Backend kapalıyken `localStorage` yedek modu ile kesintisiz oynanış; backend API adresi tanımlandığında ASP.NET Core Identity + JWT Bearer ile bulut senkronizasyonu (`GET/PUT/DELETE /api/game/state`).
- **Clean Architecture & Güvenli Web API (`backend/`):** DTO izolasyonu, JWT claim tabanlı IDOR koruması, global `ProblemDetails` hata yönetimi, IP bazlı rate limiting, EF Core migration ve idempotent Seed Data.

---

## 3. Mimari Yapı (Clean Architecture)

```text
Antigravityproje/
├── AGENTS.md                        # Mimari rehber, komutlar ve çoklu ajan orkestrasyonu
├── PROMPTS.md                       # Geliştirme sürecindeki promptlar, slash komutları ve müdahaleler
├── LICENSE                          # MIT Lisansı
├── assets/                          # Ekran görüntüleri ve tasarım varlıkları
├── docs/
│   ├── api-collection.json          # Postman v2.1 API koleksiyonu
│   └── er-diagram.md                # Mermaid veritabanı ER diyagramı
├── frontend/                        # Three.js 3D Web İstemcisi (HTML5, CSS3, Vanilla JS)
│   ├── index.html
│   ├── css/style.css                # Masaüstü + mobil responsive HUD & modal stilleri
│   └── js/                          # auth.js, state.js, world3d.js, models3d.js, words_en.js vb.
├── backend/
│   ├── YuvaGame.sln
│   ├── src/
│   │   ├── Yuva.Domain/             # Varlıklar, Enum'lar (CefrTier, GameLanguage), Domain istisnaları
│   │   ├── Yuva.Application/        # DTO'lar, iş akışı servisleri, soyut arayüzler
│   │   ├── Yuva.Infrastructure/     # EF Core AppDbContext, Identity, Migrations, Repositories, JWT, Seed
│   │   └── Yuva.Presentation/       # Web API Controller'ları, Middleware, CORS, Rate Limiting, Swagger
│   └── tests/
│       ├── Yuva.UnitTests/          # Domain & Application xUnit birim testleri (13 test)
│       └── Yuva.IntegrationTests/   # WebApplicationFactory xUnit entegrasyon testleri (8 test)
└── .agent/                          # Ajanlar (agents/), beceriler (skills/) ve kurallar (rules/)
```

Bağımlılık yönü daima içe doğrudur: `Yuva.Presentation -> Yuva.Application <- Yuva.Infrastructure` ve `Yuva.Application -> Yuva.Domain`.

---

## 4. Kullanılan Teknolojiler ve AI Araçları

| Katman / Alan | Teknolojiler ve Araçlar |
| :--- | :--- |
| **Frontend** | Three.js (`r128`), HTML5, CSS3 (Responsive `@media`, `100dvh`), Vanilla JavaScript (`window.YuvaGame`), Web Audio API, Web Speech API |
| **Backend** | .NET 10 SDK (`net10.0`), ASP.NET Core Web API, Clean Architecture |
| **Veritabanı & Auth** | Entity Framework Core 10, SQLite, ASP.NET Core Identity, JWT Bearer (`HMAC-SHA256`), Fluent API, EF Core Migrations |
| **Dokümantasyon & Test** | Swashbuckle (Swagger/OpenAPI), Postman v2.1, xUnit, `Microsoft.AspNetCore.Mvc.Testing` (`WebApplicationFactory`) |
| **AI Geliştirme Ortamı** | Google Antigravity IDE, `.agent/` çoklu ajan orkestrasyonu (`orkestrator-ajan`, `backend-mimari-ajan`, `arayuz-entegre-ajan`, salt okunur `guvenlik-denetci-ajan`), `/plan`, `/agent`, `/teamwork` |

---

## 5. Yerel Kurulum ve Çalıştırma

### Ön Koşullar
- [.NET 10 SDK](https://dotnet.microsoft.com/download) (`10.0.x`)
- [Node.js](https://nodejs.org/) (frontend'i statik sunmak için `npx serve` veya alternatif olarak Python 3)

### 1) Backend Kurulumu (ASP.NET Core Web API)

1. Şablon ayar dosyasını referans alarak geliştirme JWT gizli anahtarını tanımlayın (en az 32 karakter; [appsettings.example.json](file:///c:/Users/tayfu/OneDrive/Belgeler/Antigravityproje/backend/src/Yuva.Presentation/appsettings.example.json) şablonunu inceleyin):
   ```powershell
   dotnet user-secrets init --project backend/src/Yuva.Presentation
   dotnet user-secrets set "Jwt:Key" "GelismeIcinEnAz32KarakterlikGucluGizliAnahtar!" --project backend/src/Yuva.Presentation
   ```
2. Bağımlılıkları geri yükleyin, çözümü derleyin ve tüm testleri çalıştırın:
   ```powershell
   dotnet restore backend/YuvaGame.sln
   dotnet build backend/YuvaGame.sln
   dotnet test backend/YuvaGame.sln
   ```
3. Web API sunucusunu başlatın (uygulama açılışta migration'ları ve CEFR kelime Seed Data'sını otomatik uygular):
   ```powershell
   dotnet run --project backend/src/Yuva.Presentation
   ```
   - API adresi: `http://localhost:5007` (veya `https://localhost:7147`)
   - Swagger UI (Development ortamında): `http://localhost:5007/swagger`
   - Sağlık kontrolü: `http://localhost:5007/health`

### 2) Frontend Çalıştırma ve API'ye Bağlama

```powershell
npx serve frontend -l 5500
```
Tarayıcıda `http://localhost:5500` adresini açın.
- **Yerel Mod (Varsayılan):** Ek ayar yapmadan `localStorage` üzerinde anında oynanabilir.
- **Backend API Modu:** Tarayıcı geliştirici konsolundan API adresini tanımlayıp sayfayı yenileyin:
  ```javascript
  localStorage.setItem('yuva_api_base_url', 'http://localhost:5007');
  location.reload();
  ```

---

## 6. Ekran Görüntüleri (`assets/`) ve Demo Video

Deploy ve ekran görüntüsü alma aşamasından sonra `assets/` klasörüne eklenecek görseller için ayrılmış alanlar:

| Görünüm | Dosya Yolu (Planlanan) | Açıklama |
| :--- | :--- | :--- |
| Masaüstü 3D Açık Dünya & HUD | `assets/screenshot-desktop-3d.png` | 2 katlı ev, bahçe ve üst HUD görünümü |
| Kullanıcı Giriş & Kayıt Modalı | `assets/screenshot-auth-modal.png` | JWT/Identity uyumlu giriş ekranı |
| Mobil Responsive Görünüm | `assets/screenshot-mobile-hud.png` | Dar ekranlarda taşmasız HUD ve modal düzeni |
| Swagger / OpenAPI Dokümantasyonu | `assets/screenshot-swagger.png` | `/swagger` uç nokta listesi ve Bearer yetkilendirme |

- **60–90 Saniyelik Demo Video:** `[Video Linki Eklenecek]`

---

## 7. Yapay Zeka Kullanım Beyanı

Bu projenin mevcut Three.js oyun yapısından Clean Architecture tabanlı ASP.NET Core Web API mimarisine dönüştürülmesinde, katmanlı proje iskeletinin, EF Core migration/seed altyapısının, birim/entegrasyon testlerinin ve güvenlik denetimi kontrollerinin hazırlanmasında Google Antigravity yapay zeka geliştirme ortamı ile çoklu ajan orkestrasyonu kullanılmıştır. Üretilen tüm kodlar, güvenlik kuralları ve test senaryoları salt okunur güvenlik denetçisi (`guvenlik-denetci-ajan`) raporları ve yerel `dotnet test` doğrulamaları doğrultusunda incelenmiş, gerekli düzenlemeler uygulanarak doğrulanmıştır.
