using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Yuva.Domain.Entities;

namespace Yuva.Infrastructure.Persistence.Configurations;

public sealed class UserMasteredWordConfiguration : IEntityTypeConfiguration<UserMasteredWord>
{
    public void Configure(EntityTypeBuilder<UserMasteredWord> builder)
    {
        builder.ToTable("UserMasteredWords");

        builder.HasKey(w => w.Id);

        builder.Property(w => w.Id)
            .ValueGeneratedNever();

        builder.Property(w => w.WordKey)
            .HasMaxLength(120)
            .IsRequired();

        builder.Property(w => w.CefrTier)
            .HasConversion<string>()
            .HasMaxLength(8)
            .IsRequired();

        builder.Property(w => w.Language)
            .HasConversion<string>()
            .HasMaxLength(8)
            .IsRequired();

        builder.HasIndex(w => new { w.GameProfileId, w.WordKey, w.CefrTier, w.Language })
            .IsUnique();
    }
}
