using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Yuva.Domain.Entities;
using Yuva.Domain.Enums;
using Yuva.Infrastructure.Identity;

namespace Yuva.Infrastructure.Persistence.Seed;

/// <summary>
/// Uygulama başlangıcında EF Core migration'larını uygular ve başlangıç sözlük/örnek verilerini idempotent şekilde tohumlar.
/// </summary>
public static class AppDbSeeder
{
    public static async Task InitializeAndSeedAsync(
        IServiceProvider serviceProvider,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        await using var scope = serviceProvider.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (dbContext.Database.IsRelational())
        {
            await dbContext.Database.MigrateAsync(cancellationToken);
        }

        await SeedVocabularyAsync(dbContext, cancellationToken);
        await SeedConfiguredDemoUserAsync(scope.ServiceProvider, dbContext, configuration, cancellationToken);
    }

    private static async Task SeedVocabularyAsync(AppDbContext dbContext, CancellationToken cancellationToken)
    {
        var existingCodes = await dbContext.VocabularyWords
            .AsNoTracking()
            .Select(w => w.Code)
            .ToHashSetAsync(cancellationToken);

        var catalog = GetInitialVocabularyCatalog();
        var toInsert = catalog
            .Where(w => !existingCodes.Contains(w.Code))
            .ToList();

        if (toInsert.Count > 0)
        {
            await dbContext.VocabularyWords.AddRangeAsync(toInsert, cancellationToken);
            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }

    private static async Task SeedConfiguredDemoUserAsync(
        IServiceProvider services,
        AppDbContext dbContext,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        var seedSection = configuration.GetSection("SeedData:DemoUser");
        var enabled = seedSection.GetValue<bool>("Enabled");
        var email = seedSection["Email"];
        var username = seedSection["Username"];
        var password = seedSection["Password"];

        if (!enabled ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var existing = await userManager.FindByEmailAsync(email.Trim().ToLowerInvariant());
        if (existing is not null)
        {
            return;
        }

        var user = new ApplicationUser
        {
            UserName = username.Trim(),
            Email = email.Trim().ToLowerInvariant(),
            EmailConfirmed = true,
            CreatedAtUtc = DateTime.UtcNow
        };

        var createResult = await userManager.CreateAsync(user, password);
        if (!createResult.Succeeded)
        {
            return;
        }

        var profile = GameProfile.CreateInitial(user.Id);
        await dbContext.GameProfiles.AddAsync(profile, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private static IReadOnlyList<VocabularyWord> GetInitialVocabularyCatalog() =>
    [
        // --- A1 ---
        VocabularyWord.Create("elma", "Elma", "Apple", CefrTier.A1, "Yiyecek", "Kırmızı, çıtır ve tatlı bir meyve.", "🍎", "elma"),
        VocabularyWord.Create("anahtar", "Anahtar", "Key", CefrTier.A1, "Ev Eşyası", "Kilitli kapıları ve sandıkları açmaya yarar.", "🔑", "anahtar"),
        VocabularyWord.Create("kitap", "Kitap", "Book", CefrTier.A1, "Eğitim", "Sayfalarını çevirip hikayeler okuduğumuz nesne.", "📘", "kitap"),
        VocabularyWord.Create("kupa", "Kupa", "Cup", CefrTier.A1, "Mutfak", "Sıcak çay veya kahve içmek için kulplu bardak.", "☕", "kupa"),
        VocabularyWord.Create("lamba", "Lamba", "Lamp", CefrTier.A1, "Ev Eşyası", "Akşamları odayı sıcak ışığıyla aydınlatır.", "💡", "lamba"),
        VocabularyWord.Create("saat", "Saat", "Clock", CefrTier.A1, "Ev Eşyası", "Zamanı gösterir, sabahları ziliyle uyandırır.", "⏰", "saat"),
        VocabularyWord.Create("kalem", "Kalem", "Pencil", CefrTier.A1, "Eğitim", "Yazı yazmak ve resim çizmek için kullanılır.", "✏️", "kalem"),
        VocabularyWord.Create("sapka", "Şapka", "Hat", CefrTier.A1, "Giyim", "Güneşten veya soğuktan korunmak için başa takılır.", "👒", "sapka"),
        VocabularyWord.Create("house_a1", "Ev", "House", CefrTier.A1, "Ev", "İçinde yaşadığımız yapı.", "🏠", "lamba"),
        VocabularyWord.Create("garden_a1", "Bahçe", "Garden", CefrTier.A1, "Doğa", "Çiçek ve sebze yetiştirilen yeşil alan.", "🌿", "elma"),

        // --- A2 ---
        VocabularyWord.Create("yastik", "Yastık", "Pillow", CefrTier.A2, "Ev Eşyası", "Koltukta veya yatakta başımızı yasladığımız yumuşak eşya.", "🛋️", "yastik"),
        VocabularyWord.Create("makas", "Makas", "Scissors", CefrTier.A2, "Araç", "Kağıt veya kumaş kesmek için iki saplı alet.", "✂️", "makas"),
        VocabularyWord.Create("caydanlik", "Çaydanlık", "Kettle", CefrTier.A2, "Mutfak", "İçinde mis gibi sıcak çay demlenir veya su kaynatılır.", "🫖", "caydanlik"),
        VocabularyWord.Create("gozluk", "Gözlük", "Glasses", CefrTier.A2, "Aksesuar", "Daha net görmek veya güneşten korunmak için takılır.", "👓", "gozluk"),
        VocabularyWord.Create("semsiye", "Şemsiye", "Umbrella", CefrTier.A2, "Eşya", "Yağmurlu günlerde ıslanmamak için açılır.", "☂️", "semsiye"),
        VocabularyWord.Create("mum", "Mum", "Candle", CefrTier.A2, "Ev Eşyası", "Üstünde minik bir alevle sıcak koku ve ışık verir.", "🕯️", "mum"),
        VocabularyWord.Create("kurabiye", "Kurabiye", "Cookie", CefrTier.A2, "Yiyecek", "Çikolata parçacıklı, fırından yeni çıkmış tatlı atıştırmalık.", "🍪", "kurabiye"),
        VocabularyWord.Create("mektup", "Mektup", "Letter", CefrTier.A2, "İletişim", "İçinde sevdiklerimize yazılmış sıcak satırlar taşıyan zarf.", "✉️", "mektup"),

        // --- B1 ---
        VocabularyWord.Create("wooden_spoon", "Tahta Kaşık", "Wooden Spoon", CefrTier.B1, "Mutfak", "Mutfakta çorba ve yemek karıştırmak için kullanılan ahşap gereç.", "🥄", "wooden_spoon"),
        VocabularyWord.Create("ceramic_vase", "Seramik Vazo", "Ceramic Vase", CefrTier.B1, "Dekorasyon", "İçine çiçek konulan, el yapımı parlak seramik süs eşyası.", "🏺", "ceramic_vase"),
        VocabularyWord.Create("magnifying_glass", "Büyüteç", "Magnifying Glass", CefrTier.B1, "Araç", "Küçük yazıları ve ipuçlarını büyük görmek için mercekli araç.", "🔍", "magnifying_glass"),
        VocabularyWord.Create("chandelier", "Avize", "Chandelier", CefrTier.B1, "Dekorasyon", "Tavana asılan, çok kollu şık aydınlatma armatürü.", "💡", "chandelier"),
        VocabularyWord.Create("kamera", "Kamera", "Camera", CefrTier.B1, "Teknoloji", "Güzel anıları fotoğraflayıp saklamak için kullanılır.", "📷", "kamera"),
        VocabularyWord.Create("saksi", "Saksı", "Flowerpot", CefrTier.B1, "Bahçe", "İçinde yeşil yapraklı ev bitkisi yetişir.", "🪴", "saksi"),
        VocabularyWord.Create("architecture_b1", "Mimari", "Architecture", CefrTier.B1, "Şehir", "Bina ve yapı tasarlama sanatı ve bilimi.", "🏛️", "ceramic_vase"),
        VocabularyWord.Create("harvest_b1", "Hasat", "Harvest", CefrTier.B1, "Bahçe", "Yetişen ürünlerin tarladan veya bahçeden toplanması.", "🌾", "saksi"),

        // --- B2 ---
        VocabularyWord.Create("hourglass", "Kum Saati", "Hourglass", CefrTier.B2, "Bilim", "İnce kum tanelerinin akışıyla zamanı ölçen klasik araç.", "⏳", "hourglass"),
        VocabularyWord.Create("thermostat", "Termostat", "Thermostat", CefrTier.B2, "Teknoloji", "Odanın sıcaklığını ölçüp otomatik sabit tutan akıllı cihaz.", "🌡️", "thermostat"),
        VocabularyWord.Create("barometer", "Barometre", "Barometer", CefrTier.B2, "Bilim", "Atmosfer basıncını ölçerek hava durumunu tahmin eden alet.", "🧭", "barometer"),
        VocabularyWord.Create("porcelain", "Porselen", "Porcelain", CefrTier.B2, "Mutfak", "İnce beyaz kilden pişirilmiş, mavi desenli zarif sofra eşyası.", "🍽️", "porcelain"),
        VocabularyWord.Create("sustainability_b2", "Sürdürülebilirlik", "Sustainability", CefrTier.B2, "Ekoloji", "Kaynakları gelecek nesilleri koruyarak kullanma yaklaşımı.", "♻️", "saksi"),
        VocabularyWord.Create("innovation_b2", "Yenilikçilik", "Innovation", CefrTier.B2, "Teknoloji", "Yeni fikirlerin uygulanabilir ürün veya süreçlere dönüştürülmesi.", "🚀", "thermostat")
    ];
}
