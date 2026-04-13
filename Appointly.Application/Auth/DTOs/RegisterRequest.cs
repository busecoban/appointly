namespace Appointly.Application.Auth.DTOs;

public sealed record RegisterRequest(
    string TenantName,
    string FirstName,
    string LastName,
    string Email,
    string Password);
