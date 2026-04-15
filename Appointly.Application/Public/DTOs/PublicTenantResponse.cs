namespace Appointly.Application.Public.DTOs;

public sealed record PublicTenantResponse(
    string Name,
    string Slug,
    IReadOnlyList<ServiceResponse> Services);
