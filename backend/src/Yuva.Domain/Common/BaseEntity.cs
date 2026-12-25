namespace Yuva.Domain.Common;

/// <summary>
/// Tüm domain varlıkları için temel kimlik ve UTC zaman damgası alanlarını sağlar.
/// </summary>
public abstract class BaseEntity
{
    public Guid Id { get; protected set; } = Guid.NewGuid();
    public DateTime CreatedAtUtc { get; protected set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; protected set; } = DateTime.UtcNow;

    protected void Touch()
    {
        UpdatedAtUtc = DateTime.UtcNow;
    }
}
