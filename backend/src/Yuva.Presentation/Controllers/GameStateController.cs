using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yuva.Application.Common.Interfaces;
using Yuva.Application.DTOs.GameState;
using Yuva.Domain.Exceptions;

namespace Yuva.Presentation.Controllers;

/// <summary>
/// Sıcak Yuva 3D oyuncu kayıt durumu ve ilerleme senkronizasyonu uç noktaları.
/// </summary>
[ApiController]
[Authorize]
[Route("api/game/state")]
public sealed class GameStateController : ControllerBase
{
    private readonly IGameStateService _gameStateService;
    private readonly ICurrentUserService _currentUserService;

    public GameStateController(IGameStateService gameStateService, ICurrentUserService currentUserService)
    {
        _gameStateService = gameStateService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(GameStateResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<GameStateResponseDto>> GetState(CancellationToken cancellationToken)
    {
        var userId = RequireCurrentUserId();
        var state = await _gameStateService.GetStateAsync(userId, cancellationToken);
        return Ok(state);
    }

    [HttpPut]
    [ProducesResponseType(typeof(GameStateResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<GameStateResponseDto>> SaveState(
        [FromBody] SaveGameStateRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = RequireCurrentUserId();
        var updated = await _gameStateService.SaveStateAsync(userId, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete]
    [ProducesResponseType(typeof(GameStateResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<GameStateResponseDto>> ResetState(CancellationToken cancellationToken)
    {
        var userId = RequireCurrentUserId();
        var reset = await _gameStateService.ResetStateAsync(userId, cancellationToken);
        return Ok(reset);
    }

    private string RequireCurrentUserId()
    {
        return _currentUserService.UserId
            ?? throw new UnauthorizedDomainException("Geçerli kullanıcı oturumu bulunamadı.");
    }
}
