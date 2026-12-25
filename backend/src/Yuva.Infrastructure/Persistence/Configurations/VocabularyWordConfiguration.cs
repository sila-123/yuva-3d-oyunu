using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Yuva.Domain.Entities;

namespace Yuva.Infrastructure.Persistence.Configurations;

public sealed class VocabularyWordConfiguration : IEntityTypeConfiguration<VocabularyWord>
{
    public void Configure(EntityTypeBuilder<VocabularyWord> builder)
    {
        builder.ToTable("VocabularyWords");

        builder.HasKey(v => v.Id);

        builder.Property(v => v.Id)
            .ValueGeneratedNever();

        builder.Property(v => v.Code)
            .HasMaxLength(80)
            .IsRequired();

        builder.HasIndex(v => v.Code)
            .IsUnique();

        builder.Property(v => v.WordTr)
            .HasMaxLength(120)
            .IsRequired();

        builder.Property(v => v.WordEn)
            .HasMaxLength(120)
            .IsRequired();

        builder.Property(v => v.CefrTier)
            .HasConversion<string>()
            .HasMaxLength(8)
            .IsRequired();

        builder.Property(v => v.Category)
            .HasMaxLength(60)
            .IsRequired();

        builder.Property(v => v.HintTr)
            .HasMaxLength(300);

        builder.Property(v => v.Emoji)
            .HasMaxLength(16);

        builder.Property(v => v.ModelId)
            .HasMaxLength(80);
    }
}
