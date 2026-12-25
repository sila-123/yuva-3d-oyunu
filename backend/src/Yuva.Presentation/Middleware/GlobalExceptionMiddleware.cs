using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Yuva.Domain.Exceptions;

namespace Yuva.Presentation.Middleware;

/// <summary>
/// Tüm beklenmeyen ve domain kaynaklı hataları standart ProblemDetails formatına dönüştürür.
/// </summary>
public sealed class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public GlobalExceptionMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, title, detail) = MapException(exception);

        if (statusCode >= 500)
        {
            _logger.LogError(exception, "Beklenmeyen sunucu hatası. TraceId: {TraceId}", context.TraceIdentifier);
        }
        else
        {
            _logger.LogWarning("İşlem hatası ({StatusCode}): {Message}. TraceId: {TraceId}",
                statusCode, exception.Message, context.TraceIdentifier);
        }

        if (context.Response.HasStarted)
        {
            return;
        }

        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };
        problem.Extensions["message"] = detail;
        problem.Extensions["error"] = detail;
        problem.Extensions["traceId"] = context.TraceIdentifier;

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/problem+json; charset=utf-8";

        var json = JsonSerializer.Serialize(problem, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }

    private (int StatusCode, string Title, string Detail) MapException(Exception exception) =>
        exception switch
        {
            ValidationDomainException => ((int)HttpStatusCode.BadRequest, "Doğrulama Hatası", exception.Message),
            UnauthorizedDomainException => ((int)HttpStatusCode.Unauthorized, "Yetkisiz Erişim", exception.Message),
            NotFoundDomainException => ((int)HttpStatusCode.NotFound, "Kayıt Bulunamadı", exception.Message),
            ConflictException => ((int)HttpStatusCode.Conflict, "Çakışma", exception.Message),
            _ => (
                (int)HttpStatusCode.InternalServerError,
                "Sunucu Hatası",
                _environment.IsDevelopment()
                    ? exception.Message
                    : "İşlem sırasında beklenmeyen bir hata oluştu.")
        };
}
