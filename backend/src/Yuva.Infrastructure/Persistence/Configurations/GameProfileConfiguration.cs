using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Yuva.Domain.Entities;
using Yuva.Infrastructure.Identity;

namespace Yuva.Infrastructure.Persistence.Configurations;

public sealed class GameProfileConfiguration : IEntityTypeConfiguration<GameProfile>
{
    public void Configure(EntityTypeBuilder<GameProfile> builder)
    {
        builder.ToTable("GameProfiles");

        builder.HasKey(p => p.Id);

        builder.Property(p => p.Id)
            .ValueGeneratedNever();

        builder.Property(p => p.UserId)
            .HasMaxLength(450)
            .IsRequired();

        builder.HasIndex(p => p.UserId)
            .IsUnique();

        builder.Property(p => p.ProgressionVersion)
            .IsRequired();

        builder.Property(p => p.Gold)
            .IsRequired();

        builder.Property(p => p.Day)
            .IsRequired();

        builder.Property(p => p.Level)
            .IsRequired();

        builder.Property(p => p.CefrTier)
            .HasConversion<string>()
            .HasMaxLength(8)
            .IsRequired();

        builder.Property(p => p.Language)
            .HasConversion<string>()
            .HasMaxLength(8)
            .IsRequired();

        builder.Property(p => p.StateJson)
            .IsRequired();

        builder.HasOne<ApplicationUser>()
            .WithOne()
            .HasForeignKey<GameProfile>(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(p => p.MasteredWords)
            .WithOne()
            .HasForeignKey(w => w.GameProfileId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(p => p.MasteredWords)
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
