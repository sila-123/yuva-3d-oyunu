# PROMPTS.md — Yapay Zeka Destekli Geliştirme Günlüğü & Prompt Kayıtları

Bu dosya, **Sıcak Yuva 3D** projesinin Çankırı Karatekin Üniversitesi **"Yapay Zeka Destekli Uygulama Geliştirme Ödevi"** yönergesine uygun biçimde dönüştürülmesi sürecinde kullanılan temel promptları, Antigravity slash komutlarını, üretilen çıktıları ve yapılan teknik müdahaleleri belgeler.

---

## 1. Kullanılan Antigravity Slash Komutları ve Çoklu Ajan İş Akışı

Geliştirme sürecinde Antigravity çalışma alanında aşağıdaki 3 farklı yaklaşım/komut akışı kullanılmıştır:

1. **`/plan` — Aşamalı Geçiş ve Mimari Planlama:**
   - Mevcut çalışan `yuva-oyunu/` 3D istemcisini bozmadan `frontend/` klasörüne taşıma planının oluşturulması, göreli script/CSS yollarının (`css/style.css?v=17`, 17 adet `js/*.js`) doğrulanması ve `Domain -> Application <- Infrastructure <- Presentation` bağımlılık yönünün adım adım tasarlanması için kullanıldı.
2. **`/agent` — Uzman Ajan Tanımları ve Delegasyon (`.agent/agents/*.md`):**
   - `orkestrator-ajan`, `backend-mimari-ajan`, `arayuz-entegre-ajan` ve salt okunur `guvenlik-denetci-ajan` rolleri YAML başlıklarıyla tanımlandı; kurulum sonrasında `guvenlik-denetci-ajan` alt ajanı doğrudan salt okunur denetim için çalıştırıldı ve tarayıcı doğrulaması için `browser` alt ajanı devreye alındı.
3. **`/teamwork` — Çoklu Ajan Koordinasyonu (Geliştirme → Güvenlik Denetimi → Doğrulama):**
   - Backend kurulumu (`Yuva.Domain`, `Yuva.Application`, `Yuva.Infrastructure`, `Yuva.Presentation`), frontend API istemci sertleştirmesi (`frontend/js/auth.js`) ve salt okunur güvenlik denetçisi (`guvenlik-denetci-ajan`) arasında geri bildirim döngüsü kuruldu; ilk denetimdeki 6 bulgu giderildikten sonra ikinci denetimle **`ONAYLANDI`** sonucu alındı.

---

## 2. Kritik Promptlar (Birebir Metinleriyle)

### Prompt 1 — Kök Dizin, Ajanlar, Beceriler ve Kurallar Altyapısı
```text
Mevcut Antigravityproje kök dizininde yer alan 3D oyun projemi Çankırı Karatekin Üniversitesi "Yapay Zeka Destekli Uygulama Geliştirme Ödevi" yönergesine uygun hale getirmeye başlıyoruz. İlk adım olarak mevcut oyun dosyalarını bozmadan frontend/ klasörüne taşıyacak şekilde planla ve kök dizinde şu dosyaları oluştur:

AGENTS.md: Projenin Clean Architecture (Domain, Application, Infrastructure, Presentation) yapısını, derleme/çalıştırma komutlarını ve çoklu ajan orkestrasyonunu özetleyen ana dosya.

Ajanlar (.agent/agents/ altında, her birinin en üstünde YAML name ve description başlığıyla):

orkestrator-ajan.md (Yönetici ajan: görevleri analiz eder ve ilgili uzmana yönlendirir)

backend-mimari-ajan.md (Uzman: ASP.NET Core, Clean Architecture, EF Core, Migration)

guvenlik-denetci-ajan.md (Salt okunur / read-only: DTO, Identity, CORS ve güvenlik denetçisi)

arayuz-entegre-ajan.md (Uzman: frontend/ içindeki 3D oyun ve mobil uyumluluk)

Skill Dosyaları (.agent/skills/*/SKILL.md, her birinde YAML name ve description başlığıyla): katmanli-mimari, guvenlik-ve-identity, veritabani-ve-migration, oyun-api-entegrasyon, temiz-kod-ve-test.

Rule Dosyaları (.agent/rules/*.md): kodlama-standartlari.md, veritabani-kurallari.md, guvenlik-ve-dto-kurallari.md, hata-yonetimi-kurallari.md, ui-ve-responsive-kurallari.md.

Temel Depo Dosyaları: .gitignore (bin/, obj/, .vs/, node_modules/, *.db, *.sqlite hariç), LICENSE (MIT) ve boş docs/ ile assets/ klasörleri.
```
- **Üretilen Çıktı Özeti:** `AGENTS.md`, `.gitignore`, `LICENSE`, boş `docs/` ve `assets/` klasörleri ile `.agent/agents/` (4 ajan), `.agent/skills/` (5 beceri) ve `.agent/rules/` (5 kural) dosyaları oluşturuldu; `yuva-oyunu/` içindeki 19 dosyanın göreli yolları incelenerek güvenli taşıma planı hazırlandı.

---

### Prompt 2 — `yuva-oyunu/` İçeriğinin `frontend/` Altına Taşınması ve Doğrulanması
```text
Onaylıyorum. yuva-oyunu/ içeriğini frontend/ klasörüne taşıyıp doğrula. Ardından backend/ altında Clean Architecture (ASP.NET Core Web API, EF Core, Migration, Identity, Seed Data, DTO, Swagger ve xUnit testleri) kurulumuna geçmek için hazır olduğunda bana bilgi ver.
```
- **Üretilen Çıktı Özeti:** 19 oyun dosyası (`index.html`, `css/style.css`, 17 `js/*.js`) `frontend/` altına taşındı ve boşalan `yuva-oyunu/` kaldırıldı. `index.html` içindeki 15 yerel kaynak referansı (`Missing: 0`) ve 17 JS dosyasının `node --check` sözdizimi kontrolü (`Syntax failures: 0`) doğrulandı.
- **Karşılaşılan Durum / Manuel Not:** `browser` alt ajanı yerel Chrome DevTools `DevToolsActivePort` bağlantısı açık olmadığı için otomatik canlı tarayıcı oturumuna bağlanamadı; bu durum açıkça raporlanıp statik doğrulama ile teyit sağlandı.

---

### Prompt 3 — ASP.NET Core Clean Architecture Backend Kurulumu
```text
Onaylıyorum, backend/ kurulumuna başlayabilirsin. Ayrıca veritabanı bağlantı dizesi ve JWT ayarları için appsettings.example.json şablon dosyasını oluşturmayı ve kurulum bittiğinde docs/api-collection.json (Postman koleksiyonu) eklemeyi unutma.
```
- **Üretilen Çıktı Özeti:** `backend/YuvaGame.sln` altında 4 katmanlı çözüm (`Yuva.Domain`, `Yuva.Application`, `Yuva.Infrastructure`, `Yuva.Presentation`), EF Core SQLite `AppDbContext`, Fluent API konfigürasyonları, `InitialCreate` migration, idempotent CEFR kelime tohumlama (`AppDbSeeder`), ASP.NET Core Identity + JWT Bearer kimlik doğrulama, Global Exception Middleware (`ProblemDetails`), Swagger/OpenAPI, `appsettings.example.json`, `docs/api-collection.json` ve 2 test projesi (`Yuva.UnitTests`, `Yuva.IntegrationTests`) oluşturuldu.

---

### Prompt 4 — Salt Okunur Güvenlik Denetimi (`guvenlik-denetci-ajan` Alt Ajanı)
```text
Salt okunur (read-only) güvenlik denetimi gerçekleştir. Hiçbir dosyayı değiştirme, silme veya oluşturma.

Denetlenecek kapsam:
1. Clean Architecture bağımlılık sınırları: backend/src/Yuva.Domain/Yuva.Domain.csproj, Yuva.Application/Yuva.Application.csproj, Yuva.Infrastructure/Yuva.Infrastructure.csproj, Yuva.Presentation/Yuva.Presentation.csproj
2. DTO sınırı ve Entity sızıntısı: backend/src/Yuva.Presentation/Controllers/*, backend/src/Yuva.Application/DTOs/*, backend/src/Yuva.Infrastructure/Identity/AuthService.cs
3. ASP.NET Core Identity, JWT, Secret yönetimi ve CORS: backend/src/Yuva.Presentation/Program.cs, appsettings.json, appsettings.example.json, backend/src/Yuva.Infrastructure/Identity/JwtTokenService.cs, DependencyInjection.cs
4. Kullanıcı veri izolasyonu (IDOR) ve girdi doğrulama: GameStateController.cs, GameStateService.cs, AuthController.cs
5. Hata yönetimi ve Migration kuralları: GlobalExceptionMiddleware.cs, AppDbSeeder.cs, Persistence/Configurations/*
6. Proje güvenlik ve DTO kuralları (.agent/rules/guvenlik-ve-dto-kurallari.md ve .agent/rules/hata-yonetimi-kurallari.md)
```
- **Üretilen Çıktı Özeti:** İlk denetimde Kritik/Yüksek açık bulunmadı; 3 Orta (`Enum.TryParse` sayısal string kabulü, `GameStateService` alt/üst sınır ve payload limit eksikleri, `frontend/js/auth.js` `401` oturum temizleme eksikliği) ve 3 Düşük (base `appsettings.json` Swagger/AllowedHosts, rate limiter + şifre politikası, `auth.js` API base URL doğrulama) bulgu raporlandı. Tüm bulgular giderildikten sonra gönderilen takip denetiminde **`ONAYLANDI`** sonucu alındı.

---

### Prompt 5 — GitHub Standartları, ER Diyagramı, README ve Mobil Uyumluluk
```text
Backend kurulumu tamamlandı ve Swagger (http://localhost:5007/swagger) sorunsuz çalışıyor. Şimdi ödev yönergesindeki GitHub Standartları ve dokümantasyon gereksinimlerini eksiksiz hazırlayalım:

PROMPTS.md (Kök dizinde): Bu projede kullandığımız kritik promptları (en az 5 tanesi birebir metinleriyle), kullanılan en az 3 farklı Antigravity slash command'ı (/plan, /agent, /teamwork), üretilen çıktı özetlerini ve yapılan manuel düzenlemeleri kaydet.

docs/er-diagram.md: Veritabanı tablolarını (AspNetUsers, PlayerProfiles, FarmPlots, PropertyPlots, PlacedFurniture, VocabularyWords vb.) ve aralarındaki ilişkileri gösteren bir Mermaid ER diyagramı oluştur.

README.md (Kök dizinde): ...

Mobil Uyum (Responsive) Kontrolü: frontend/ içindeki CSS'te hem masaüstü hem de mobil ekranlarda üst barın (HUD) ve giriş ekranının taşma/bozulma yapmadığını kontrol edip gerekiyorsa @media kurallarıyla düzelt.
```
- **Üretilen Çıktı Özeti:** `PROMPTS.md`, `docs/er-diagram.md`, `README.md` oluşturuldu ve `frontend/css/style.css` ile `frontend/index.html` dosyalarında masaüstü/mobil HUD ve giriş modalı taşma sorunları `@media` kurallarıyla düzeltildi.

---

## 3. Yapılan Manuel Müdahaleler ve Düzeltmeler

1. **`.NET 10` Çözüm Dosyası ve NuGet Sürüm Uyumluluğu:** `dotnet new sln` varsayılan olarak `.slnx` ürettiği için `--format sln` ile `YuvaGame.sln` yeniden oluşturuldu. NuGet'in `.NET 11` paketlerini çekmesi (`NU1107`/`NU1202`) ve `10.0.6` uyarıları (`NU1902`/`NU1903`) üzerine tüm `.NET` paketleri `10.0.16`, `Swashbuckle.AspNetCore` `10.1.5` ve `Microsoft.Bcl.Cryptography` `10.0.16` olarak sabitlendi; `dotnet build` **0 uyarı, 0 hata** durumuna getirildi.
2. **Infrastructure Katman Ayrımı (`SignInManager` Yerine `UserManager`):** `Yuva.Infrastructure` sınıf kitaplığını HTTP/Cookie bağımlılığından arındırmak için `AuthService` içinde `SignInManager` yerine doğrudan `UserManager<ApplicationUser>` üzerinden `CheckPasswordAsync` ve `AccessFailedAsync` / `IsLockedOutAsync` kilitleme akışı kuruldu.
3. **EF Core İstemci Üretimli `Guid` Takibi Düzeltmesi:** İlk `Yuva.IntegrationTests` koşusunda `PutAndGetState_PersistsAndIsolatesPerUser` testi `DbUpdateConcurrencyException` (`500`) yakaladı. `BaseEntity` üzerinde önceden atanan `Guid.NewGuid()` değerlerinin yeni çocuk varlık (`UserMasteredWord`) eklenirken EF Core tarafından `Modified` sanılmasını önlemek için tüm entity konfigürasyonlarına `.ValueGeneratedNever()` eklendi ve `InitialCreate` migration'ı yenilendi.
4. **Güvenlik Denetimi Sertleştirmeleri:** `CefrTierParser.TryParseStrict` ile sayısal enum enjeksiyonu engellendi, `GameStateService` içinde JSON alanı aralık kontrolleri (`MaxGoldValue`, `MaxDayValue`, `MaxWordKeyLength`) sıkılaştırıldı, `AuthPolicy` Fixed Window Rate Limiter eklendi, şifre politikası en az 8 karakter (büyük/küçük harf + rakam) olacak şekilde backend ve `frontend/js/auth.js` arasında hizalandı; `401` durumunda token temizlenip yerel kaydın korunması sağlandı.
5. **Mobil Responsive CSS İyileştirmeleri:** `frontend/css/style.css` incelendiğinde `.ctrl-chip` üzerindeki `white-space: nowrap`, `.quests-two-col` içindeki `minmax(320px, 1fr)`, `.auth-card` üzerindeki `max-height` / `overflow-y` eksikliği ve `.hunt-hud-pill` `top: 96px` konumunun mobil çok satırlı HUD ile çakışması tespit edilerek `100dvh`, `safe-area-inset-*`, `@media (max-width: 1120px / 768px / 480px)` ve `@media (pointer: coarse)` (`min-height: 44px`) kurallarıyla düzeltildi.
