using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;

namespace Yuva.IntegrationTests;

/// <summary>
/// Her test sınıfı için izole geçici SQLite veritabanı ve test JWT ayarlarıyla API sunucusunu ayağa kaldırır.
/// </summary>
public sealed class CustomWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly string _dbPath = Path.Combine(
        Path.GetTempPath(),
        $"yuva_integration_{Guid.NewGuid():N}.db");

    public CustomWebApplicationFactory()
    {
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", $"Data Source={_dbPath}");
        builder.UseSetting("Jwt:Issuer", "YuvaTestIssuer");
        builder.UseSetting("Jwt:Audience", "YuvaTestAudience");
        builder.UseSetting("Jwt:Key", $"TestOnly_Ephemeral_SigningKey_{Guid.NewGuid():N}");
        builder.UseSetting("Jwt:ExpirationMinutes", "60");
        builder.UseSetting("Cors:AllowedOrigins:0", "http://localhost:5500");
        builder.UseSetting("Swagger:Enabled", "true");
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        SqliteConnection.ClearAllPools();

        foreach (var suffix in new[] { "", "-wal", "-shm" })
        {
            var file = _dbPath + suffix;
            if (File.Exists(file))
            {
                try
                {
                    File.Delete(file);
                }
                catch
                {
                    // Geçici dosya silinemezse yoksay
                }
            }
        }
    }
}
