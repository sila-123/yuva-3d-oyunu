using Microsoft.EntityFrameworkCore;
using Yuva.Application.Common.Interfaces;
using Yuva.Domain.Entities;
using Yuva.Domain.Enums;

namespace Yuva.Infrastructure.Persistence.Repositories;

public sealed class GameProfileRepository : IGameProfileRepository
{
    private readonly AppDbContext _dbContext;

    public GameProfileRepository(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<GameProfile?> GetByUserIdAsync(
        string userId,
        bool asNoTracking = false,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.GameProfiles
            .Include(p => p.MasteredWords)
            .Where(p => p.UserId == userId);

        if (asNoTracking)
        {
            query = query.AsNoTracking();
        }

        return await query.FirstOrDefaultAsync(cancellationToken);
    }

    public async Task AddAsync(GameProfile profile, CancellationToken cancellationToken = default)
    {
        await _dbContext.GameProfiles.AddAsync(profile, cancellationToken);
    }
}

public sealed class VocabularyRepository : IVocabularyRepository
{
    private readonly AppDbContext _dbContext;

    public VocabularyRepository(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<VocabularyWord>> GetAllAsync(
        CefrTier? cefrTier = null,
        string? category = null,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.VocabularyWords.AsNoTracking();

        if (cefrTier.HasValue)
        {
            query = query.Where(w => w.CefrTier == cefrTier.Value);
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            var normalized = category.Trim();
            query = query.Where(w => w.Category == normalized);
        }

        return await query
            .OrderBy(w => w.CefrTier)
            .ThenBy(w => w.WordEn)
            .ToListAsync(cancellationToken);
    }
}

public sealed class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _dbContext;

    public UnitOfWork(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _dbContext.SaveChangesAsync(cancellationToken);
    }
}
