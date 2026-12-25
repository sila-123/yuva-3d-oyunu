using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Yuva.Domain.Entities;
using Yuva.Infrastructure.Identity;

namespace Yuva.Infrastructure.Persistence;

/// <summary>
/// Sıcak Yuva 3D uygulamasının Entity Framework Core ve Identity veritabanı bağlamı.
/// </summary>
public sealed class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<GameProfile> GameProfiles => Set<GameProfile>();
    public DbSet<UserMasteredWord> UserMasteredWords => Set<UserMasteredWord>();
    public DbSet<VocabularyWord> VocabularyWords => Set<VocabularyWord>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
