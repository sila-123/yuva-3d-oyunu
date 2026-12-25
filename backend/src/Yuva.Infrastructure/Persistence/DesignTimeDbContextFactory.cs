using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Yuva.Infrastructure.Persistence;

/// <summary>
/// 'dotnet ef migrations' komutları sırasında çalışma zamanı secret'larına ihtiyaç duymadan DbContext oluşturur.
/// </summary>
public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        optionsBuilder.UseSqlite("Data Source=yuva_game_design.db");
        return new AppDbContext(optionsBuilder.Options);
    }
}
