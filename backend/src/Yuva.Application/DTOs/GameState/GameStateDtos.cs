using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace Yuva.Application.DTOs.GameState;

/// <summary>
/// Oyuncunun CEFR kelime öğrenme ve seviye ilerleme özetini taşıyan DTO.
/// </summary>
public sealed class GameProgressionDto
{
    [Range(1, 100, ErrorMessage = "İlerleme sürümü geçersiz.")]
    public int ProgressionVersion { get; set; } = 2;

    [Range(1, 1000, ErrorMessage = "Seviye 1 ile 1000 arasında olmalıdır.")]
    public int Level { get; set; } = 1;

    [RegularExpression("^(A1|A2|B1|B2)$", ErrorMessage = "CEFR seviyesi yalnızca A1, A2, B1 veya B2 olabilir.")]
    public string CefrTier { get; set; } = "A1";

    public Dictionary<string, List<string>>? MasteredWords { get; set; }

    public JsonElement? LevelStats { get; set; }

    public DateTime? UpdatedAt { get; set; }
}

/// <summary>
/// İstemciden gelen tam oyun durumunu kaydetme DTO'su (kullanıcı kimliği JWT claim'inden alınır).
/// </summary>
public sealed class SaveGameStateRequestDto
{
    [Required(ErrorMessage = "Oyun durumu (state) alanı zorunludur.")]
    public JsonElement State { get; set; }

    public GameProgressionDto? Progression { get; set; }
}

/// <summary>
/// İstemciye döndürülen tam oyun durumu ve ilerleme özeti DTO'su.
/// </summary>
public sealed class GameStateResponseDto
{
    public string UserId { get; init; } = string.Empty;
    public int Level { get; init; }
    public string CefrTier { get; init; } = "A1";
    public int Gold { get; init; }
    public int Day { get; init; }
    public string Language { get; init; } = "tr";
    public int ProgressionVersion { get; init; } = 2;
    public DateTime UpdatedAtUtc { get; init; }
    public JsonElement State { get; init; }
    public GameProgressionDto Progression { get; init; } = new();
}
