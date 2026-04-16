namespace Appointly.Application.Auth.DTOs;

public sealed record AuthResponse(
    string Token,
    DateTime ExpiresAt,
    Guid UserId,
    Guid TenantId,
    string Role,
    string Email,
    string TenantName);
