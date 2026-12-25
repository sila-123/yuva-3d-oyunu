namespace Yuva.Application.DTOs.Vocabulary;

/// <summary>
/// Sözlükteki CEFR kelime ve 3D nesne kaydı DTO'su.
/// </summary>
public sealed record VocabularyWordDto(
    string Code,
    string WordTr,
    string WordEn,
    string CefrTier,
    string Category,
    string HintTr,
    string Emoji,
    string ModelId);
