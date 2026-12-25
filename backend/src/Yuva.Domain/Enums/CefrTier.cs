namespace Yuva.Domain.Enums;

/// <summary>
/// Sıcak Yuva 3D kelime öğrenme sistemi için CEFR dil seviyeleri.
/// </summary>
public enum CefrTier
{
    A1 = 1,
    A2 = 2,
    B1 = 3,
    B2 = 4
}

/// <summary>
/// Sayısal string enjeksiyonunu engelleyen sıkı CEFR ayrıştırıcısı.
/// </summary>
public static class CefrTierParser
{
    public static bool TryParseStrict(string? value, out CefrTier tier)
    {
        switch (value?.Trim().ToUpperInvariant())
        {
            case "A1":
                tier = CefrTier.A1;
                return true;
            case "A2":
                tier = CefrTier.A2;
                return true;
            case "B1":
                tier = CefrTier.B1;
                return true;
            case "B2":
                tier = CefrTier.B2;
                return true;
            default:
                tier = default;
                return false;
        }
    }
}
