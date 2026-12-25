using Yuva.Domain.Entities;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.UnitTests.Domain;

public sealed class GameProfileTests
{
    [Fact]
    public void CreateInitial_WithValidUserId_SetsExpectedDefaults()
    {
        var profile = GameProfile.CreateInitial("user-123");

        Assert.Equal("user-123", profile.UserId);
        Assert.Equal(140, profile.Gold);
        Assert.Equal(1, profile.Day);
        Assert.Equal(1, profile.Level);
        Assert.Equal(CefrTier.A1, profile.CefrTier);
        Assert.Equal(GameLanguage.Tr, profile.Language);
        Assert.Equal(2, profile.ProgressionVersion);
        Assert.Equal("{}", profile.StateJson);
        Assert.Empty(profile.MasteredWords);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void CreateInitial_WithBlankUserId_ThrowsValidationDomainException(string userId)
    {
        Assert.Throws<ValidationDomainException>(() => GameProfile.CreateInitial(userId));
    }

    [Fact]
    public void UpdateSnapshot_WithNegativeGold_ThrowsValidationDomainException()
    {
        var profile = GameProfile.CreateInitial("user-123");

        Assert.Throws<ValidationDomainException>(() =>
            profile.UpdateSnapshot(-5, 1, 1, CefrTier.A1, GameLanguage.Tr, 2, "{}", []));
    }

    [Fact]
    public void UpdateSnapshot_SyncsUniqueMasteredWords_WithoutDuplicates()
    {
        var profile = GameProfile.CreateInitial("user-123");
        var incoming = new[]
        {
            ("elma", CefrTier.A1, GameLanguage.En),
            ("elma", CefrTier.A1, GameLanguage.En),
            ("kitap", CefrTier.A1, GameLanguage.Tr),
            ("ceramic_vase", CefrTier.B1, GameLanguage.En)
        };

        profile.UpdateSnapshot(320, 4, 2, CefrTier.A2, GameLanguage.En, 2, "{\"gold\":320}", incoming);

        Assert.Equal(320, profile.Gold);
        Assert.Equal(4, profile.Day);
        Assert.Equal(2, profile.Level);
        Assert.Equal(CefrTier.A2, profile.CefrTier);
        Assert.Equal(GameLanguage.En, profile.Language);
        Assert.Equal(3, profile.MasteredWords.Count);
    }

    [Fact]
    public void ResetToInitial_RestoresDefaultStatsAndClearsMasteredWords()
    {
        var profile = GameProfile.CreateInitial("user-123");
        profile.UpdateSnapshot(
            999,
            12,
            5,
            CefrTier.B2,
            GameLanguage.En,
            2,
            "{\"gold\":999}",
            [("hourglass", CefrTier.B2, GameLanguage.En)]);

        profile.ResetToInitial();

        Assert.Equal(140, profile.Gold);
        Assert.Equal(1, profile.Day);
        Assert.Equal(1, profile.Level);
        Assert.Equal(CefrTier.A1, profile.CefrTier);
        Assert.Equal(GameLanguage.Tr, profile.Language);
        Assert.Equal("{}", profile.StateJson);
        Assert.Empty(profile.MasteredWords);
    }

    [Fact]
    public void VocabularyWord_Create_NormalizesCode()
    {
        var word = VocabularyWord.Create("  ELMA ", "Elma", "Apple", CefrTier.A1, "Yiyecek", "Meyve", "🍎", "elma");

        Assert.Equal("elma", word.Code);
        Assert.Equal("Apple", word.WordEn);
        Assert.Equal(CefrTier.A1, word.CefrTier);
    }
}
