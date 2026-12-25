using Yuva.Domain.Common;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.Domain.Entities;

/// <summary>
/// Oyuncunun Sıcak Yuva 3D ilerlemesini ve tam sahne kaydını temsil eden çekirdek varlık.
/// </summary>
public sealed class GameProfile : BaseEntity
{
    private readonly List<UserMasteredWord> _masteredWords = [];

    private GameProfile()
    {
    }

    private GameProfile(string userId, string stateJson)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ValidationDomainException("Kullanıcı kimliği boş olamaz.");
        }

        UserId = userId.Trim();
        StateJson = string.IsNullOrWhiteSpace(stateJson) ? "{}" : stateJson;
    }

    public string UserId { get; private set; } = string.Empty;
    public int ProgressionVersion { get; private set; } = 2;
    public int Gold { get; private set; } = 140;
    public int Day { get; private set; } = 1;
    public GameLanguage Language { get; private set; } = GameLanguage.Tr;
    public int Level { get; private set; } = 1;
    public CefrTier CefrTier { get; private set; } = CefrTier.A1;
    public string StateJson { get; private set; } = "{}";

    public IReadOnlyCollection<UserMasteredWord> MasteredWords => _masteredWords.AsReadOnly();

    public static GameProfile CreateInitial(string userId, string stateJson = "{}")
    {
        return new GameProfile(userId, stateJson);
    }

    /// <summary>
    /// İstemciden gelen doğrulanmış oyun durumunu ve öğrenilen kelimeleri günceller.
    /// </summary>
    public void UpdateSnapshot(
        int gold,
        int day,
        int level,
        CefrTier cefrTier,
        GameLanguage language,
        int progressionVersion,
        string stateJson,
        IEnumerable<(string WordKey, CefrTier Tier, GameLanguage Language)> masteredWords)
    {
        if (gold < 0)
        {
            throw new ValidationDomainException("Altın miktarı negatif olamaz.");
        }

        if (day < 1)
        {
            throw new ValidationDomainException("Oyun günü 1'den küçük olamaz.");
        }

        if (level < 1)
        {
            throw new ValidationDomainException("Oyuncu seviyesi 1'den küçük olamaz.");
        }

        if (progressionVersion < 1)
        {
            throw new ValidationDomainException("İlerleme sürümü geçersiz.");
        }

        if (string.IsNullOrWhiteSpace(stateJson))
        {
            throw new ValidationDomainException("Oyun durumu JSON verisi boş olamaz.");
        }

        Gold = gold;
        Day = day;
        Level = level;
        CefrTier = cefrTier;
        Language = language;
        ProgressionVersion = progressionVersion;
        StateJson = stateJson;

        SyncMasteredWords(masteredWords);
        Touch();
    }

    /// <summary>
    /// Oyuncunun oyun verisini başlangıç durumuna sıfırlar.
    /// </summary>
    public void ResetToInitial()
    {
        Gold = 140;
        Day = 1;
        Level = 1;
        CefrTier = CefrTier.A1;
        Language = GameLanguage.Tr;
        ProgressionVersion = 2;
        StateJson = "{}";
        _masteredWords.Clear();
        Touch();
    }

    private void SyncMasteredWords(IEnumerable<(string WordKey, CefrTier Tier, GameLanguage Language)> incomingWords)
    {
        var existingKeys = _masteredWords
            .Select(w => (w.WordKey, w.CefrTier, w.Language))
            .ToHashSet();

        foreach (var (wordKey, tier, language) in incomingWords)
        {
            var normalizedKey = wordKey.Trim();
            if (string.IsNullOrWhiteSpace(normalizedKey))
            {
                continue;
            }

            if (existingKeys.Add((normalizedKey, tier, language)))
            {
                _masteredWords.Add(UserMasteredWord.Create(Id, normalizedKey, tier, language));
            }
        }
    }
}
