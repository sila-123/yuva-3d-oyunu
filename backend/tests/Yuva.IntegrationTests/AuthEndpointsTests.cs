using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Yuva.Application.DTOs.Auth;

namespace Yuva.IntegrationTests;

public sealed class AuthEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public AuthEndpointsTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Register_WithValidData_Returns201AndJwtToken_WithoutLeakingIdentityFields()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var payload = new
        {
            username = $"oyuncu_{suffix}",
            email = $"oyuncu_{suffix}@ornek.com",
            password = "Pass1234"
        };

        var response = await _client.PostAsJsonAsync("/api/auth/register", payload);
        var rawJson = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        using var doc = JsonDocument.Parse(rawJson);
        var root = doc.RootElement;
        Assert.True(root.TryGetProperty("token", out var tokenProp));
        Assert.False(string.IsNullOrWhiteSpace(tokenProp.GetString()));
        Assert.Equal(payload.username, root.GetProperty("username").GetString());
        Assert.Equal(payload.email, root.GetProperty("email").GetString());

        // Identity dahili alanları kesinlikle sızdırılmamalı
        Assert.False(root.TryGetProperty("passwordHash", out _));
        Assert.False(root.TryGetProperty("securityStamp", out _));
    }

    [Fact]
    public async Task Register_WithDuplicateEmail_Returns409Conflict()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var email = $"dup_{suffix}@ornek.com";

        var first = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = $"userA_{suffix}",
            email,
            password = "Pass1234"
        });
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);

        var second = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = $"userB_{suffix}",
            email,
            password = "Pass1234"
        });
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
    }

    [Fact]
    public async Task Login_WithValidAndInvalidCredentials_WorksAsExpected()
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var username = $"zeynep_{suffix}";
        var email = $"zeynep_{suffix}@ornek.com";

        var regRes = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username,
            email,
            password = "Pass1234"
        });
        Assert.Equal(HttpStatusCode.Created, regRes.StatusCode);

        var loginRes = await _client.PostAsJsonAsync("/api/auth/login", new
        {
            identifier = email,
            password = "Pass1234"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);
        var auth = await loginRes.Content.ReadFromJsonAsync<AuthResponseDto>();
        Assert.NotNull(auth);
        Assert.Equal(username, auth!.Username);

        var badRes = await _client.PostAsJsonAsync("/api/auth/login", new
        {
            identifier = username,
            password = "WrongPassword1"
        });
        Assert.Equal(HttpStatusCode.Unauthorized, badRes.StatusCode);
    }

    [Fact]
    public async Task GetMe_RequiresAuthorizationAndReturnsSummary()
    {
        var unauth = await _client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, unauth.StatusCode);

        var suffix = Guid.NewGuid().ToString("N")[..8];
        var regRes = await _client.PostAsJsonAsync("/api/auth/register", new
        {
            username = $"me_{suffix}",
            email = $"me_{suffix}@ornek.com",
            password = "Pass1234"
        });
        var auth = await regRes.Content.ReadFromJsonAsync<AuthResponseDto>();

        using var req = new HttpRequestMessage(HttpMethod.Get, "/api/auth/me");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);
        var meRes = await _client.SendAsync(req);

        Assert.Equal(HttpStatusCode.OK, meRes.StatusCode);
        var summary = await meRes.Content.ReadFromJsonAsync<UserProfileSummaryDto>();
        Assert.NotNull(summary);
        Assert.Equal(auth.UserId, summary!.UserId);
        Assert.Equal(140, summary.Gold);
    }
}
