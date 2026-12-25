---
description: Entity Framework Core, DbContext yerleşimi, Fluent API, sorgu performansı ve migration zorunluluk kuralları.
---

# Veritabanı ve Migration Kuralları

1. **Katman Yerleşimi:**
   - `AppDbContext` ve tüm `IEntityTypeConfiguration<T>` sınıfları yalnızca `Infrastructure` katmanında tanımlanır.
   - `Domain` varlıkları EF Core veya veritabanı sağlayıcısına özgü attribute'lardan (`[Table]`, `[Column]`, `[ForeignKey]` vb.) mümkün olduğunca arındırılır; eşlemeler Fluent API ile yapılır.
2. **Migration Zorunluluğu:**
   - Tüm tablo, sütun, indeks ve ilişki değişiklikleri EF Core Migration (`dotnet ef migrations add ...`) ile takip edilir.
   - Üretim veya test veritabanı şeması için çalışma zamanında `Database.EnsureCreated()` kullanılması yasaktır; şema güncellemeleri migration üzerinden yürütülür.
3. **Veri Bütünlüğü ve İzolasyon:**
   - Kullanıcıya ait oyun verisi (`GameState`, ilerleme, envanter vb.) mutlaka `UserId` dış anahtarı (foreign key) ve benzersiz/uygun indeks ile Identity kullanıcısına bağlanır.
   - Tüm kayıt zaman damgaları (`CreatedAtUtc`, `UpdatedAtUtc`) UTC formatında saklanır.
4. **Sorgu ve Depo Kuralları:**
   - Değişiklik yapılmayan okuma sorgularında `.AsNoTracking()` kullanılır.
   - Controller içinde doğrudan LINQ sorgusu veya `DbContext` çağrısı yazılmaz; veritabanı erişimi Repository/Service arayüzleri üzerinden yapılır.
   - Yerel `.db`, `.sqlite`, `.sqlite3`, `*-wal`, `*-shm` dosyaları kesinlikle Git deposuna eklenmez (`.gitignore` ile hariç tutulur).
