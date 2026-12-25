using Yuva.Domain.Common;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.Domain.Entities;

/// <summary>
/// Kullanıcının CEFR seviyesine veya Türkçe moduna göre öğrendiği benzersiz kelime kaydı.
/// </summary>
public sealed class UserMasteredWord : BaseEntity
{
    private UserMasteredWord()
    {
    }

    private UserMasteredWord(Guid gameProfileId, string wordKey, CefrTier cefrTier, GameLanguage language)
    {
        if (gameProfileId == Guid.Empty)
        {
            throw new ValidationDomainException("Oyun profili kimliği geçersiz.");
        }

        if (string.IsNullOrWhiteSpace(wordKey))
        {
            throw new ValidationDomainException("Kelime anahtarı boş olamaz.");
        }

        GameProfileId = gameProfileId;
        WordKey = wordKey.Trim();
        CefrTier = cefrTier;
        Language = language;
        MasteredAtUtc = DateTime.UtcNow;
    }

    public Guid GameProfileId { get; private set; }
    public string WordKey { get; private set; } = string.Empty;
    public CefrTier CefrTier { get; private set; }
    public GameLanguage Language { get; private set; }
    public DateTime MasteredAtUtc { get; private set; }

    public static UserMasteredWord Create(Guid gameProfileId, string wordKey, CefrTier cefrTier, GameLanguage language)
    {
        return new UserMasteredWord(gameProfileId, wordKey, cefrTier, language);
    }
}
