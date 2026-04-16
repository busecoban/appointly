namespace Appointly.Application.Public.DTOs;

public sealed record PublicTenantResponse(
    string Name,
    string Slug,
    string? Tagline,
    string? ContactEmail,
    string? Phone,
    string? Address,
    string? WorkingHours,
    IReadOnlyList<ServiceResponse> Services);
