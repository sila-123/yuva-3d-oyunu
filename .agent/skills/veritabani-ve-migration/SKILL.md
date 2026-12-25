---
name: veritabani-ve-migration
description: >-
  Entity Framework Core DbContext, Fluent API varlık yapılandırmaları, SQLite
  veya ilişkisel veritabanı bağlantısı ve EF Core migration yönetimi yapılırken
  kullanılır.
---

# Veritabanı ve Migration Becerisi

Bu beceri, `Yuva.Infrastructure` katmanında EF Core `DbContext` tasarımını, veri modellerinin yapılandırılmasını ve migration yaşam döngüsünü tutarlı şekilde yönetmek için kullanılır.

## Uygulama Adımları

1. **DbContext ve Konfigürasyon Ayrımı:**
   - `AppDbContext` sınıfını `Yuva.Infrastructure/Persistence/` altında tut; Identity kullanılıyorsa `IdentityDbContext<ApplicationUser>` tabanından türet.
   - Her varlık için `IEntityTypeConfiguration<T>` sınıfları (`Configurations/` klasörü) yaz ve `OnModelCreating` içinde `ApplyConfigurationsFromAssembly` çağır.
   - Domain varlıklarını EF Core attribute'larıyla (`[Table]`, `[Column]` vb.) kirletmemek için Fluent API'yi tercih et.
2. **İlişkiler ve İndeksler:**
   - Kullanıcı oyun kaydı (`GameStateRecord` / `PlayerProgress`) ile kullanıcı kimliği (`UserId`) arasında benzersiz (`HasIndex(...).IsUnique()`) veya açık foreign key ilişkisi tanımla.
   - Zaman damgaları (`CreatedAtUtc`, `UpdatedAtUtc`) için tutarlı UTC kayıt düzeni kullan.
3. **Migration İş Akışı:**
   - Model veya konfigürasyon değiştirdiğinde mutlaka yeni bir migration üret:
     ```powershell
     dotnet ef migrations add <AnlamliMigrationAdi> --project backend/src/Yuva.Infrastructure --startup-project backend/src/Yuva.Presentation
     ```
   - Veritabanını güncelle:
     ```powershell
     dotnet ef database update --project backend/src/Yuva.Infrastructure --startup-project backend/src/Yuva.Presentation
     ```
   - Çalışma zamanında `Database.EnsureCreated()` kullanma; şema yönetimi yalnızca migration ile yapılmalıdır.
4. **Sorgu Performansı ve Depo Güvenliği:**
   - Salt okunur sorgularda `.AsNoTracking()` kullan.
   - `.db`, `.sqlite` ve `.sqlite-wal/.shm` dosyalarının `.gitignore` tarafından hariç tutulduğunu koru.

## Doğrulama

- `dotnet ef migrations list` ile bekleyen (`Pending`) migration kalmadığını kontrol et.
- `git status` çıktısında yerel `.db` / `.sqlite` veritabanı dosyasının takip edilmediğini doğrula.
