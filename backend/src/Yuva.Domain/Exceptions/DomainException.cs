namespace Yuva.Domain.Exceptions;

/// <summary>
/// Domain iş kuralı ihlallerinin temel istisna sınıfı.
/// </summary>
public abstract class DomainException : Exception
{
    protected DomainException(string message) : base(message)
    {
    }
}

public sealed class ValidationDomainException : DomainException
{
    public ValidationDomainException(string message) : base(message)
    {
    }
}

public sealed class ConflictException : DomainException
{
    public ConflictException(string message) : base(message)
    {
    }
}

public sealed class NotFoundDomainException : DomainException
{
    public NotFoundDomainException(string message) : base(message)
    {
    }
}

public sealed class UnauthorizedDomainException : DomainException
{
    public UnauthorizedDomainException(string message) : base(message)
    {
    }
}
