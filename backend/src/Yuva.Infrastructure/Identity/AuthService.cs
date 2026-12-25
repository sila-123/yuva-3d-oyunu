using Microsoft.AspNetCore.Identity;
using Yuva.Application.Common.Interfaces;
using Yuva.Application.DTOs.Auth;
using Yuva.Domain.Entities;
using Yuva.Domain.Exceptions;

namespace Yuva.Infrastructure.Identity;

/// <summary>
/// ASP.NET Core Identity ve JWT tabanlı kayıt/giriş uygulama servisi.
/// </summary>
public sealed class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IGameProfileRepository _profileRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ITokenService _tokenService;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        IGameProfileRepository profileRepository,
        IUnitOfWork unitOfWork,
        ITokenService tokenService)
    {
        _userManager = userManager;
        _profileRepository = profileRepository;
        _unitOfWork = unitOfWork;
        _tokenService = tokenService;
    }

    public async Task<AuthResponseDto> RegisterAsync(
        RegisterRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var cleanUsername = request.Username.Trim();
        var cleanEmail = request.Email.Trim().ToLowerInvariant();

        if (await _userManager.FindByNameAsync(cleanUsername) is not null)
        {
            throw new ConflictException("Bu kullanıcı adı zaten kayıtlı! Farklı bir kullanıcı adı seçin.");
        }

        if (await _userManager.FindByEmailAsync(cleanEmail) is not null)
        {
            throw new ConflictException("Bu e-posta adresiyle zaten bir hesap var!");
        }

        var user = new ApplicationUser
        {
            UserName = cleanUsername,
            Email = cleanEmail,
            CreatedAtUtc = DateTime.UtcNow
        };

        var createResult = await _userManager.CreateAsync(user, request.Password);
        if (!createResult.Succeeded)
        {
            var errors = string.Join(" ", createResult.Errors.Select(e => e.Description));
            throw new ValidationDomainException($"Kayıt doğrulanamadı: {errors}");
        }

        var initialProfile = GameProfile.CreateInitial(user.Id);
        await _profileRepository.AddAsync(initialProfile, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var (token, expiresAtUtc) = _tokenService.GenerateAccessToken(user.Id, user.UserName!, user.Email!);
        return new AuthResponseDto(user.Id, user.UserName!, user.Email!, token, expiresAtUtc);
    }

    public async Task<AuthResponseDto> LoginAsync(
        LoginRequestDto request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var identifier = request.ResolveIdentifier();
        if (string.IsNullOrWhiteSpace(identifier))
        {
            throw new ValidationDomainException("Kullanıcı adı veya e-posta adresi zorunludur.");
        }

        var user = identifier.Contains('@', StringComparison.Ordinal)
            ? await _userManager.FindByEmailAsync(identifier)
            : await _userManager.FindByNameAsync(identifier);

        user ??= await _userManager.FindByNameAsync(identifier);

        if (user is null)
        {
            throw new UnauthorizedDomainException("Kullanıcı adı, e-posta veya şifre hatalı.");
        }

        if (await _userManager.IsLockedOutAsync(user))
        {
            throw new UnauthorizedDomainException("Çok fazla hatalı giriş denemesi. Hesabınız geçici olarak kilitlendi.");
        }

        var passwordValid = await _userManager.CheckPasswordAsync(user, request.Password);
        if (!passwordValid)
        {
            await _userManager.AccessFailedAsync(user);
            if (await _userManager.IsLockedOutAsync(user))
            {
                throw new UnauthorizedDomainException("Çok fazla hatalı giriş denemesi. Hesabınız geçici olarak kilitlendi.");
            }

            throw new UnauthorizedDomainException("Kullanıcı adı, e-posta veya şifre hatalı.");
        }

        await _userManager.ResetAccessFailedCountAsync(user);

        var (token, expiresAtUtc) = _tokenService.GenerateAccessToken(
            user.Id,
            user.UserName ?? identifier,
            user.Email ?? string.Empty);

        return new AuthResponseDto(
            user.Id,
            user.UserName ?? identifier,
            user.Email ?? string.Empty,
            token,
            expiresAtUtc);
    }

    public async Task<UserProfileSummaryDto> GetCurrentUserProfileAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new UnauthorizedDomainException("Kullanıcı kimliği doğrulanamadı.");
        }

        var user = await _userManager.FindByIdAsync(userId)
            ?? throw new NotFoundDomainException("Kullanıcı hesabı bulunamadı.");

        var profile = await _profileRepository.GetByUserIdAsync(user.Id, asNoTracking: true, cancellationToken);

        return new UserProfileSummaryDto(
            user.Id,
            user.UserName ?? string.Empty,
            user.Email ?? string.Empty,
            profile?.Level ?? 1,
            profile?.CefrTier.ToString() ?? "A1",
            profile?.Gold ?? 140,
            profile?.Day ?? 1,
            profile?.MasteredWords.Count ?? 0);
    }
}
