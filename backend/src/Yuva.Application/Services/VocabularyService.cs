using Yuva.Application.Common.Interfaces;
using Yuva.Application.DTOs.Vocabulary;
using Yuva.Domain.Enums;
using Yuva.Domain.Exceptions;

namespace Yuva.Application.Services;

/// <summary>
/// Sıcak Yuva 3D CEFR kelime sözlüğünü DTO sınırıyla dışarı sunan servis.
/// </summary>
public sealed class VocabularyService : IVocabularyService
{
    private readonly IVocabularyRepository _vocabularyRepository;

    public VocabularyService(IVocabularyRepository vocabularyRepository)
    {
        _vocabularyRepository = vocabularyRepository;
    }

    public async Task<IReadOnlyList<VocabularyWordDto>> GetWordsAsync(
        string? cefrTier,
        string? category,
        CancellationToken cancellationToken = default)
    {
        CefrTier? parsedTier = null;
        if (!string.IsNullOrWhiteSpace(cefrTier))
        {
            if (!CefrTierParser.TryParseStrict(cefrTier, out var tier))
            {
                throw new ValidationDomainException("Geçersiz CEFR filtresi. İzin verilen değerler: A1, A2, B1, B2.");
            }

            parsedTier = tier;
        }

        var words = await _vocabularyRepository.GetAllAsync(parsedTier, category?.Trim(), cancellationToken);
        return words
            .Select(w => new VocabularyWordDto(
                w.Code,
                w.WordTr,
                w.WordEn,
                w.CefrTier.ToString(),
                w.Category,
                w.HintTr,
                w.Emoji,
                w.ModelId))
            .ToList();
    }
}
