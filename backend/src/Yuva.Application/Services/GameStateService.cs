using System.Text;
using System.Text.Json;
using Yuva.Application.Common.Interfaces;
using Yuva.Application.DTOs.GameState;
using Yuva.Domain.Entities;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.Application.Services;

/// <summary>
/// Oyuncunun Sıcak Yuva 3D oyun durumunu kullanıcı izolasyonunu koruyarak yönetir.
/// </summary>
public sealed class GameStateService : IGameStateService
{
    private const int MaxStatePayloadBytes = 512 * 1024;
    private const int MaxProgressionPayloadBytes = 128 * 1024;
    private const int MaxWordKeyLength = 120;
    private const int MaxMasteredWordsPerSync = 5000;
    private const int MaxGoldValue = 1_000_000_000;
    private const int MaxDayValue = 1_000_000;
    private const int MaxLevelValue = 1000;
    private const int MaxProgressionVersion = 100;

    private readonly IGameProfileRepository _profileRepository;
    private readonly IUnitOfWork _unitOfWork;

    public GameStateService(IGameProfileRepository profileRepository, IUnitOfWork unitOfWork)
    {
        _profileRepository = profileRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<GameStateResponseDto> GetStateAsync(string userId, CancellationToken cancellationToken = default)
    {
        ValidateUserId(userId);

        var profile = await _profileRepository.GetByUserIdAsync(userId, asNoTracking: true, cancellationToken);
        if (profile is null)
        {
            var initial = GameProfile.CreateInitial(userId);
            await _profileRepository.AddAsync(initial, cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
            return MapToResponse(initial);
        }

        return MapToResponse(profile);
    }

    public async Task<GameStateResponseDto> SaveStateAsync(
        string userId,
        SaveGameStateRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ValidateUserId(userId);
        ArgumentNullException.ThrowIfNull(request);

        if (request.State.ValueKind != JsonValueKind.Object)
        {
            throw new ValidationDomainException("Oyun durumu (state) geçerli bir JSON nesnesi olmalıdır.");
        }

        var rawStateJson = request.State.GetRawText();
        if (Encoding.UTF8.GetByteCount(rawStateJson) > MaxStatePayloadBytes)
        {
            throw new ValidationDomainException("Oyun durumu verisi izin verilen boyut sınırını (512 KB) aşıyor.");
        }

        if (request.Progression is not null)
        {
            var progressionJson = JsonSerializer.Serialize(request.Progression);
            if (Encoding.UTF8.GetByteCount(progressionJson) > MaxProgressionPayloadBytes)
            {
                throw new ValidationDomainException("İlerleme verisi izin verilen boyut sınırını (128 KB) aşıyor.");
            }
        }

        var profile = await _profileRepository.GetByUserIdAsync(userId, asNoTracking: false, cancellationToken);
        var isNew = false;
        if (profile is null)
        {
            profile = GameProfile.CreateInitial(userId);
            isNew = true;
        }

        var gold = ReadStrictInt(request.State, "gold", profile.Gold, 0, MaxGoldValue, "Altın miktarı");
        var day = ReadStrictInt(request.State, "day", profile.Day, 1, MaxDayValue, "Oyun günü");
        var level = request.Progression?.Level
            ?? ReadStrictInt(request.State, "level", profile.Level, 1, MaxLevelValue, "Oyuncu seviyesi");
        var progressionVersion = request.Progression?.ProgressionVersion
            ?? ReadStrictInt(request.State, "progressionVersion", 2, 1, MaxProgressionVersion, "İlerleme sürümü");

        var cefrRaw = request.Progression?.CefrTier ?? ReadStringOrDefault(request.State, "cefrTier", "A1");
        var cefrTier = ParseCefrTier(cefrRaw);
        var language = ParseLanguage(ReadStringOrDefault(request.State, "lang", "tr"));

        var masteredEntries = ExtractMasteredWords(request.State, request.Progression);

        profile.UpdateSnapshot(
            gold,
            day,
            level,
            cefrTier,
            language,
            progressionVersion,
            rawStateJson,
            masteredEntries);

        if (isNew)
        {
            await _profileRepository.AddAsync(profile, cancellationToken);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapToResponse(profile);
    }

    public async Task<GameStateResponseDto> ResetStateAsync(string userId, CancellationToken cancellationToken = default)
    {
        ValidateUserId(userId);

        var profile = await _profileRepository.GetByUserIdAsync(userId, asNoTracking: false, cancellationToken);
        if (profile is null)
        {
            profile = GameProfile.CreateInitial(userId);
            await _profileRepository.AddAsync(profile, cancellationToken);
        }
        else
        {
            profile.ResetToInitial();
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return MapToResponse(profile);
    }

    private static void ValidateUserId(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new UnauthorizedDomainException("Kullanıcı kimliği doğrulanamadı.");
        }
    }

    private static int ReadStrictInt(
        JsonElement obj,
        string propertyName,
        int fallback,
        int minValue,
        int maxValue,
        string fieldLabel)
    {
        if (!obj.TryGetProperty(propertyName, out var prop) || prop.ValueKind == JsonValueKind.Null)
        {
            return fallback;
        }

        if (prop.ValueKind != JsonValueKind.Number || !prop.TryGetInt32(out var val))
        {
            throw new ValidationDomainException($"{fieldLabel} geçerli bir tam sayı olmalıdır.");
        }

        if (val < minValue || val > maxValue)
        {
            throw new ValidationDomainException($"{fieldLabel} {minValue} ile {maxValue} arasında olmalıdır.");
        }

        return val;
    }

    private static string ReadStringOrDefault(JsonElement obj, string propertyName, string fallback)
    {
        if (!obj.TryGetProperty(propertyName, out var prop) || prop.ValueKind != JsonValueKind.String)
        {
            return fallback;
        }

        var value = prop.GetString();
        return string.IsNullOrWhiteSpace(value) ? fallback : value.Trim();
    }

    private static CefrTier ParseCefrTier(string? value)
    {
        if (CefrTierParser.TryParseStrict(value, out var tier))
        {
            return tier;
        }

        throw new ValidationDomainException("Geçersiz CEFR seviyesi. İzin verilen değerler: A1, A2, B1, B2.");
    }

    private static GameLanguage ParseLanguage(string? value)
    {
        return string.Equals(value, "en", StringComparison.OrdinalIgnoreCase)
            ? GameLanguage.En
            : GameLanguage.Tr;
    }

    private static List<(string WordKey, CefrTier Tier, GameLanguage Language)> ExtractMasteredWords(
        JsonElement state,
        GameProgressionDto? progression)
    {
        var results = new List<(string WordKey, CefrTier Tier, GameLanguage Language)>();

        if (progression?.MasteredWords is not null)
        {
            foreach (var kvp in progression.MasteredWords)
            {
                if (!CefrTierParser.TryParseStrict(kvp.Key, out var tier) || kvp.Value is null)
                {
                    throw new ValidationDomainException("MasteredWords içindeki CEFR anahtarı yalnızca A1, A2, B1 veya B2 olabilir.");
                }

                foreach (var word in kvp.Value)
                {
                    AddValidatedWord(results, word, tier, GameLanguage.En);
                }
            }
        }
        else if (state.TryGetProperty("masteredWords", out var mw) && mw.ValueKind == JsonValueKind.Object)
        {
            foreach (var prop in mw.EnumerateObject())
            {
                if (!CefrTierParser.TryParseStrict(prop.Name, out var tier))
                {
                    throw new ValidationDomainException("masteredWords içindeki CEFR anahtarı yalnızca A1, A2, B1 veya B2 olabilir.");
                }

                if (prop.Value.ValueKind != JsonValueKind.Array)
                {
                    continue;
                }

                foreach (var item in prop.Value.EnumerateArray())
                {
                    var key = item.ValueKind == JsonValueKind.String ? item.GetString() : null;
                    AddValidatedWord(results, key, tier, GameLanguage.En);
                }
            }
        }

        JsonElement? statsObj = progression?.LevelStats;
        if (statsObj is null && state.TryGetProperty("levelStats", out var ls) && ls.ValueKind == JsonValueKind.Object)
        {
            statsObj = ls;
        }

        if (statsObj is { ValueKind: JsonValueKind.Object } stats &&
            stats.TryGetProperty("uniqueTrWords", out var trArr) &&
            trArr.ValueKind == JsonValueKind.Array)
        {
            foreach (var item in trArr.EnumerateArray())
            {
                var key = item.ValueKind == JsonValueKind.String ? item.GetString() : null;
                AddValidatedWord(results, key, CefrTier.A1, GameLanguage.Tr);
            }
        }

        return results;
    }

    private static void AddValidatedWord(
        List<(string WordKey, CefrTier Tier, GameLanguage Language)> results,
        string? rawKey,
        CefrTier tier,
        GameLanguage language)
    {
        if (string.IsNullOrWhiteSpace(rawKey))
        {
            return;
        }

        var trimmed = rawKey.Trim();
        if (trimmed.Length > MaxWordKeyLength)
        {
            throw new ValidationDomainException($"Kelime anahtarı en fazla {MaxWordKeyLength} karakter olabilir.");
        }

        if (results.Count >= MaxMasteredWordsPerSync)
        {
            throw new ValidationDomainException($"Tek seferde en fazla {MaxMasteredWordsPerSync} kelime kaydı gönderilebilir.");
        }

        results.Add((trimmed, tier, language));
    }

    private static GameStateResponseDto MapToResponse(GameProfile profile)
    {
        using var doc = JsonDocument.Parse(string.IsNullOrWhiteSpace(profile.StateJson) ? "{}" : profile.StateJson);
        var stateElement = doc.RootElement.Clone();

        var masteredByTier = new Dictionary<string, List<string>>
        {
            ["A1"] = [],
            ["A2"] = [],
            ["B1"] = [],
            ["B2"] = []
        };

        foreach (var word in profile.MasteredWords.Where(w => w.Language == GameLanguage.En))
        {
            var key = word.CefrTier.ToString();
            if (masteredByTier.TryGetValue(key, out var list) && !list.Contains(word.WordKey))
            {
                list.Add(word.WordKey);
            }
        }

        JsonElement? levelStats = null;
        if (stateElement.ValueKind == JsonValueKind.Object &&
            stateElement.TryGetProperty("levelStats", out var statsProp) &&
            statsProp.ValueKind == JsonValueKind.Object)
        {
            levelStats = statsProp.Clone();
        }

        return new GameStateResponseDto
        {
            UserId = profile.UserId,
            Level = profile.Level,
            CefrTier = profile.CefrTier.ToString(),
            Gold = profile.Gold,
            Day = profile.Day,
            Language = profile.Language == GameLanguage.En ? "en" : "tr",
            ProgressionVersion = profile.ProgressionVersion,
            UpdatedAtUtc = profile.UpdatedAtUtc,
            State = stateElement,
            Progression = new GameProgressionDto
            {
                ProgressionVersion = profile.ProgressionVersion,
                Level = profile.Level,
                CefrTier = profile.CefrTier.ToString(),
                MasteredWords = masteredByTier,
                LevelStats = levelStats,
                UpdatedAt = profile.UpdatedAtUtc
            }
        };
    }
}
