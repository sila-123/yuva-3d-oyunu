using Yuva.Domain.Common;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.Domain.Entities;

/// <summary>
/// Sıcak Yuva 3D oyunundaki CEFR destekli kelime ve 3D nesne sözlüğü varlığı.
/// </summary>
public sealed class VocabularyWord : BaseEntity
{
    private VocabularyWord()
    {
    }

    private VocabularyWord(
        string code,
        string wordTr,
        string wordEn,
        CefrTier cefrTier,
        string category,
        string hintTr,
        string emoji,
        string modelId)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new ValidationDomainException("Kelime kodu boş olamaz.");
        }

        if (string.IsNullOrWhiteSpace(wordTr) || string.IsNullOrWhiteSpace(wordEn))
        {
            throw new ValidationDomainException("Türkçe ve İngilizce kelime karşılıkları zorunludur.");
        }

        Code = code.Trim().ToLowerInvariant();
        WordTr = wordTr.Trim();
        WordEn = wordEn.Trim();
        CefrTier = cefrTier;
        Category = string.IsNullOrWhiteSpace(category) ? "Genel" : category.Trim();
        HintTr = hintTr?.Trim() ?? string.Empty;
        Emoji = emoji?.Trim() ?? string.Empty;
        ModelId = modelId?.Trim() ?? Code;
    }

    public string Code { get; private set; } = string.Empty;
    public string WordTr { get; private set; } = string.Empty;
    public string WordEn { get; private set; } = string.Empty;
    public CefrTier CefrTier { get; private set; }
    public string Category { get; private set; } = string.Empty;
    public string HintTr { get; private set; } = string.Empty;
    public string Emoji { get; private set; } = string.Empty;
    public string ModelId { get; private set; } = string.Empty;

    public static VocabularyWord Create(
        string code,
        string wordTr,
        string wordEn,
        CefrTier cefrTier,
        string category,
        string hintTr,
        string emoji,
        string modelId)
    {
        return new VocabularyWord(code, wordTr, wordEn, cefrTier, category, hintTr, emoji, modelId);
    }
}
