---
description: Clean Architecture katman sınırları, C# ve JavaScript kodlama standartları, isimlendirme ve temiz kod kuralları.
---

# Kodlama Standartları Kuralları

1. **Clean Architecture Bağımlılık Sınırı:**
   - `Domain` hiçbir dış NuGet paketi veya proje referansı alamaz.
   - `Application` yalnızca `Domain`'e referans verebilir; `Infrastructure` veya `Presentation` tiplerini doğrudan kullanamaz.
   - `Presentation` Controller'ları iş mantığı barındırmaz; doğrudan `DbContext` yerine `Application` katmanı servislerini çağırır.
2. **C# / .NET Kuralları:**
   - Tüm asenkron I/O metotları `Async` son ekiyle adlandırılmalı ve `CancellationToken` parametresi kabul etmelidir.
   - İsimlendirme: Sınıflar, metotlar, property'ler ve enum üyeleri `PascalCase`; yerel değişken ve parametreler `camelCase`; private alanlar `_camelCase`; arayüzler `I` ön ekiyle (`IGameStateService`).
   - Nullable reference types (`<Nullable>enable</Nullable>`) tüm `.csproj` dosyalarında etkin olmalıdır.
   - Her public arayüz ve önemli servis sınıfı için kısa XML özet yorumları (`/// <summary>`) yazılmalıdır.
3. **JavaScript (`frontend/` / `yuva-oyunu/`) Kuralları:**
   - Mevcut `window.YuvaGame` IIFE modül yapısı ve göreli script sırası korunmalıdır.
   - `var` yerine `const` ve `let` kullanılmalıdır.
   - Yeni eklenecek yardımcılar küçük, tek amaçlı ve tekrarsız (DRY) olmalıdır.
4. **Genel Temiz Kod:**
   - Kod tekrarı yasaktır; benzer bloklar ortak yardımcı metot veya veri tablosunda birleştirilir.
   - Mevcut çalışan yorumlar ve dokümantasyon, ilgili değişiklik gerektirmedikçe korunur.
