using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Yuva.Application.DTOs.Auth;
using Yuva.Application.DTOs.GameState;
using Yuva.Application.DTOs.Vocabulary;

namespace Yuva.IntegrationTests;

public sealed class GameStateEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public GameStateEndpointsTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    private async Task<AuthResponseDto> RegisterUserAsync(string prefix)
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var res = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = $"{prefix}_{suffix}",
            email = $"{prefix}_{suffix}@ornek.com",
            password = "Pass1234"
        });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<AuthResponseDto>())!;
    }

    [Fact]
    public async Task GameState_WithoutToken_Returns401Unauthorized()
    {
        var res = await _client.GetAsync("/api/game/state");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task PutAndGetState_PersistsAndIsolatesPerUser()
    {
        var userA = await RegisterUserAsync("userA");
        var userB = await RegisterUserAsync("userB");

        var payloadA = new
        {
            userId = "spoofed-id-must-be-ignored",
            state = new
            {
                progressionVersion = 2,
                gold = 875,
                day = 7,
                lang = "en",
                level = 3,
                cefrTier = "B1",
                masteredWords = new
                {
                    A1 = new[] { "elma", "kitap" },
                    A2 = new[] { "yastik" },
                    B1 = new[] { "ceramic_vase" },
                    B2 = Array.Empty<string>()
                },
                levelStats = new
                {
                    uniqueTrWords = new[] { "elma" },
                    harvestCount = 5
                }
            },
            progression = new
            {
                progressionVersion = 2,
                level = 3,
                cefrTier = "B1",
                masteredWords = new
                {
                    A1 = new[] { "elma", "kitap" },
                    A2 = new[] { "yastik" },
                    B1 = new[] { "ceramic_vase" },
                    B2 = Array.Empty<string>()
                }
            }
        };

        using var putReq = new HttpRequestMessage(HttpMethod.Put, "/api/game/state")
        {
            Content = JsonContent.Create(payloadA)
        };
        putReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", userA.Token);
        var putRes = await _client.SendAsync(putReq);
        Assert.Equal(HttpStatusCode.OK, putRes.StatusCode);

        var savedA = await putRes.Content.ReadFromJsonAsync<GameStateResponseDto>();
        Assert.NotNull(savedA);
        Assert.Equal(userA.UserId, savedA!.UserId);
        Assert.Equal(875, savedA.Gold);
        Assert.Equal("B1", savedA.CefrTier);

        // User B yalnızca kendi izole başlangıç kaydını görmeli
        using var getBReq = new HttpRequestMessage(HttpMethod.Get, "/api/game/state");
        getBReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", userB.Token);
        var getBRes = await _client.SendAsync(getBReq);
        Assert.Equal(HttpStatusCode.OK, getBRes.StatusCode);

        var stateB = await getBRes.Content.ReadFromJsonAsync<GameStateResponseDto>();
        Assert.NotNull(stateB);
        Assert.Equal(userB.UserId, stateB!.UserId);
        Assert.Equal(140, stateB.Gold);
        Assert.Equal("A1", stateB.CefrTier);
    }

    [Fact]
    public async Task DeleteState_ResetsUserProfileToInitialValues()
    {
        var user = await RegisterUserAsync("reset");

        using var putReq = new HttpRequestMessage(HttpMethod.Put, "/api/game/state")
        {
            Content = JsonContent.Create(new
            {
                state = new { gold = 500, day = 4, level = 2, cefrTier = "A2", lang = "tr" }
            })
        };
        putReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", user.Token);
        var putRes = await _client.SendAsync(putReq);
        putRes.EnsureSuccessStatusCode();

        using var delReq = new HttpRequestMessage(HttpMethod.Delete, "/api/game/state");
        delReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", user.Token);
        var delRes = await _client.SendAsync(delReq);
        Assert.Equal(HttpStatusCode.OK, delRes.StatusCode);

        var reset = await delRes.Content.ReadFromJsonAsync<GameStateResponseDto>();
        Assert.NotNull(reset);
        Assert.Equal(140, reset!.Gold);
        Assert.Equal(1, reset.Day);
        Assert.Equal(1, reset.Level);
        Assert.Equal("A1", reset.CefrTier);
    }

    [Fact]
    public async Task VocabularyAndSystemEndpoints_ReturnSeededCatalogSwaggerAndHealth()
    {
        var vocabRes = await _client.GetAsync("/api/vocabulary?cefr=A1");
        Assert.Equal(HttpStatusCode.OK, vocabRes.StatusCode);
        var words = await vocabRes.Content.ReadFromJsonAsync<List<VocabularyWordDto>>();
        Assert.NotNull(words);
        Assert.NotEmpty(words!);
        Assert.All(words, w => Assert.Equal("A1", w.CefrTier));

        var badVocab = await _client.GetAsync("/api/vocabulary?cefr=INVALID");
        Assert.Equal(HttpStatusCode.BadRequest, badVocab.StatusCode);

        var numericVocab = await _client.GetAsync("/api/vocabulary?cefr=999");
        Assert.Equal(HttpStatusCode.BadRequest, numericVocab.StatusCode);

        var healthRes = await _client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, healthRes.StatusCode);

        var swaggerRes = await _client.GetAsync("/swagger/v1/swagger.json");
        Assert.Equal(HttpStatusCode.OK, swaggerRes.StatusCode);
        var swaggerJson = await swaggerRes.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(swaggerJson);
        Assert.True(doc.RootElement.TryGetProperty("paths", out _));
    }
}
