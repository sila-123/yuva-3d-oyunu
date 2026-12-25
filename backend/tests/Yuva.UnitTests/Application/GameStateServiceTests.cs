using System.Text.Json;
using Yuva.Application.Common.Interfaces;
using Yuva.Application.DTOs.GameState;
using Yuva.Application.Services;
using Yuva.Domain.Entities;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.UnitTests.Application;

public sealed class GameStateServiceTests
{
    private sealed class InMemoryGameProfileRepository : IGameProfileRepository
    {
        private readonly Dictionary<string, GameProfile> _store = new(StringComparer.Ordinal);

        public Task<GameProfile?> GetByUserIdAsync(
            string userId,
            bool asNoTracking = false,
            CancellationToken cancellationToken = default)
        {
            _store.TryGetValue(userId, out var profile);
            return Task.FromResult(profile);
        }

        public Task AddAsync(GameProfile profile, CancellationToken cancellationToken = default)
        {
            _store[profile.UserId] = profile;
            return Task.CompletedTask;
        }
    }

    private sealed class FakeUnitOfWork : IUnitOfWork
    {
        public int SaveCount { get; private set; }

        public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            SaveCount++;
            return Task.FromResult(1);
        }
    }

    private sealed class FakeVocabularyRepository : IVocabularyRepository
    {
        private readonly IReadOnlyList<VocabularyWord> _words =
        [
            VocabularyWord.Create("elma", "Elma", "Apple", CefrTier.A1, "Yiyecek", "Meyve", "🍎", "elma"),
            VocabularyWord.Create("hourglass", "Kum Saati", "Hourglass", CefrTier.B2, "Bilim", "Zaman aracı", "⏳", "hourglass")
        ];

        public Task<IReadOnlyList<VocabularyWord>> GetAllAsync(
            CefrTier? cefrTier = null,
            string? category = null,
            CancellationToken cancellationToken = default)
        {
            var query = _words.AsEnumerable();
            if (cefrTier.HasValue) query = query.Where(w => w.CefrTier == cefrTier.Value);
            if (!string.IsNullOrWhiteSpace(category)) query = query.Where(w => w.Category == category);
            return Task.FromResult<IReadOnlyList<VocabularyWord>>(query.ToList());
        }
    }

    [Fact]
    public async Task GetStateAsync_WhenMissing_CreatesInitialProfile()
    {
        var repo = new InMemoryGameProfileRepository();
        var uow = new FakeUnitOfWork();
        var sut = new GameStateService(repo, uow);

        var result = await sut.GetStateAsync("u-1");

        Assert.Equal("u-1", result.UserId);
        Assert.Equal(140, result.Gold);
        Assert.Equal("A1", result.CefrTier);
        Assert.Equal(1, uow.SaveCount);
    }

    [Fact]
    public async Task SaveStateAsync_ExtractsStatsAndMasteredWords()
    {
        var repo = new InMemoryGameProfileRepository();
        var uow = new FakeUnitOfWork();
        var sut = new GameStateService(repo, uow);

        var json = """
        {
          "gold": 480,
          "day": 5,
          "level": 3,
          "cefrTier": "B1",
          "lang": "en",
          "progressionVersion": 2,
          "masteredWords": {
            "A1": ["elma", "kitap"],
            "B1": ["ceramic_vase"]
          },
          "levelStats": {
            "uniqueTrWords": ["saat"],
            "harvestCount": 4
          }
        }
        """;

        using var doc = JsonDocument.Parse(json);
        var request = new SaveGameStateRequestDto
        {
            State = doc.RootElement.Clone(),
            Progression = new GameProgressionDto
            {
                ProgressionVersion = 2,
                Level = 3,
                CefrTier = "B1",
                MasteredWords = new Dictionary<string, List<string>>
                {
                    ["A1"] = ["elma", "kitap"],
                    ["B1"] = ["ceramic_vase"]
                }
            }
        };

        var saved = await sut.SaveStateAsync("u-2", request);

        Assert.Equal(480, saved.Gold);
        Assert.Equal(5, saved.Day);
        Assert.Equal(3, saved.Level);
        Assert.Equal("B1", saved.CefrTier);
        Assert.Equal("en", saved.Language);
        Assert.Equal(2, saved.Progression.MasteredWords!["A1"].Count);
        Assert.Single(saved.Progression.MasteredWords["B1"]);
    }

    [Fact]
    public async Task SaveStateAsync_WhenStateIsArray_ThrowsValidationDomainException()
    {
        var sut = new GameStateService(new InMemoryGameProfileRepository(), new FakeUnitOfWork());
        using var doc = JsonDocument.Parse("[1, 2, 3]");

        await Assert.ThrowsAsync<ValidationDomainException>(() =>
            sut.SaveStateAsync("u-1", new SaveGameStateRequestDto { State = doc.RootElement.Clone() }));
    }

    [Fact]
    public async Task SaveStateAsync_WhenUserIdBlank_ThrowsUnauthorizedDomainException()
    {
        var sut = new GameStateService(new InMemoryGameProfileRepository(), new FakeUnitOfWork());
        using var doc = JsonDocument.Parse("{}");

        await Assert.ThrowsAsync<UnauthorizedDomainException>(() =>
            sut.SaveStateAsync(" ", new SaveGameStateRequestDto { State = doc.RootElement.Clone() }));
    }

    [Fact]
    public async Task VocabularyService_FiltersByCefrAndRejectsInvalidOrNumericTier()
    {
        var sut = new VocabularyService(new FakeVocabularyRepository());

        var a1Words = await sut.GetWordsAsync("A1", null);
        Assert.Single(a1Words);
        Assert.Equal("Apple", a1Words[0].WordEn);

        await Assert.ThrowsAsync<ValidationDomainException>(() => sut.GetWordsAsync("C9", null));
        await Assert.ThrowsAsync<ValidationDomainException>(() => sut.GetWordsAsync("999", null));
    }

    [Fact]
    public async Task SaveStateAsync_WhenNumericCefrOrNegativeGoldInState_ThrowsValidationDomainException()
    {
        var sut = new GameStateService(new InMemoryGameProfileRepository(), new FakeUnitOfWork());

        using var badCefrDoc = JsonDocument.Parse("{\"gold\":100,\"cefrTier\":\"999\"}");
        await Assert.ThrowsAsync<ValidationDomainException>(() =>
            sut.SaveStateAsync("u-1", new SaveGameStateRequestDto { State = badCefrDoc.RootElement.Clone() }));

        using var negativeGoldDoc = JsonDocument.Parse("{\"gold\":-50,\"cefrTier\":\"A1\"}");
        await Assert.ThrowsAsync<ValidationDomainException>(() =>
            sut.SaveStateAsync("u-1", new SaveGameStateRequestDto { State = negativeGoldDoc.RootElement.Clone() }));
    }
}
