---
name: temiz-kod-ve-test
description: >-
  Clean Code ilkelerini (SOLID, DRY, okunabilirlik) uygulamak, xUnit/NUnit
  birim ve entegrasyon testleri yazmak ve frontend/backend doğrulamasını
  çalıştırmak için kullanılır.
---

# Temiz Kod ve Test Becerisi

Bu beceri, projenin hem C# (.NET) hem JavaScript tarafında sürdürülebilir, tekrarsız ve test edilmiş kod üretmek için kullanılır.

## Temiz Kod Kontrol Adımları

1. **Tek Sorumluluk ve Kısa Metotlar:**
   - Uzun metotları tek bir sorumluluğu olan yardımcı fonksiyonlara böl; derin iç içe `if/else` yerine erken dönüş (`early return`) kullan.
   - Aynı işi yapan kod bloklarını tekrarlama (DRY); ortak yardımcı metot veya veri tablosuna çıkar.
2. **Anlamlı İsimlendirme ve Belgeleme:**
   - C# için `PascalCase` (sınıf/metot/property), `_camelCase` (private alan) ve asenkron metotlarda `Async` son eki kullan.
   - Public servis/arayüz sınıflarına kısa XML özet (`/// <summary>`) veya JSDoc/yorum ekle.
3. **Test Piramidi (Backend):**
   - **Unit Testler (`Yuva.UnitTests`):** `Domain` kuralları (örneğin seviye atlama şartları, CEFR kelime kaydı, validasyonlar) ve `Application` servisleri (sahte/mock repository ile).
   - **Integration Testler (`Yuva.IntegrationTests`):** `WebApplicationFactory<Program>` ile `/api/auth/register`, `/api/auth/login`, `/api/game/state` uç noktalarının HTTP durum kodlarını (`200`, `201`, `400`, `401`, `409` vb.) ve DTO yanıtlarını doğrula.
4. **Frontend Doğrulama:**
   - Taşıma veya düzenleme sonrasında `index.html`, `css/style.css` ve tüm `js/*.js` modüllerinin hatasız yüklendiğini, masaüstü ve mobil görünüm (`375x812`, `768x1024`, `1440x900`) düzeninin bozulmadığını kontrol et.

## Doğrulama

- Backend değişikliklerinden sonra:
  ```powershell
  dotnet build backend/YuvaGame.sln
  dotnet test backend/YuvaGame.sln --verbosity normal
  ```
- Testlerin geçici/atlanan (`Skip`) iddia içermediğini ve tüm testlerin gerçekten çalıştığını doğrula.
