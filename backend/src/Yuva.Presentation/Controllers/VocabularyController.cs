using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yuva.Application.Common.Interfaces;
using Yuva.Application.DTOs.Vocabulary;

namespace Yuva.Presentation.Controllers;

/// <summary>
/// Sıcak Yuva 3D CEFR kelime sözlüğü uç noktası.
/// </summary>
[ApiController]
[Route("api/vocabulary")]
public sealed class VocabularyController : ControllerBase
{
    private readonly IVocabularyService _vocabularyService;

    public VocabularyController(IVocabularyService vocabularyService)
    {
        _vocabularyService = vocabularyService;
    }

    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<VocabularyWordDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<VocabularyWordDto>>> GetWords(
        [FromQuery] string? cefr,
        [FromQuery] string? category,
        CancellationToken cancellationToken)
    {
        var words = await _vocabularyService.GetWordsAsync(cefr, category, cancellationToken);
        return Ok(words);
    }
}
