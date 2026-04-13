using Appointly.Application.Auth;
using Appointly.Application.Auth.DTOs;

namespace Appointly.API.Endpoints;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth").WithTags("Auth");

        group.MapPost("/register", async (
            RegisterRequest request,
            IAuthService authService,
            CancellationToken ct) =>
        {
            try
            {
                var response = await authService.RegisterAsync(request, ct);
                return Results.Ok(response);
            }
            catch (InvalidOperationException ex)
            {
                return Results.Conflict(new { ex.Message });
            }
        })
        .WithName("Register")
        .WithSummary("Register a new tenant and admin user")
        .Produces<AuthResponse>()
        .Produces(StatusCodes.Status409Conflict);

        group.MapPost("/login", async (
            LoginRequest request,
            IAuthService authService,
            CancellationToken ct) =>
        {
            try
            {
                var response = await authService.LoginAsync(request, ct);
                return Results.Ok(response);
            }
            catch (UnauthorizedAccessException)
            {
                return Results.Unauthorized();
            }
        })
        .WithName("Login")
        .WithSummary("Login and receive a JWT token")
        .Produces<AuthResponse>()
        .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }
}
