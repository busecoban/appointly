using Appointly.Application.Common.Interfaces;
using Appointly.Application.Services;
using Appointly.Application.Services.DTOs;
using Appointly.Domain.Entities;

namespace Appointly.API.Endpoints;

public static class ServiceEndpoints
{
    public static IEndpointRouteBuilder MapServiceEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/services")
            .WithTags("Services")
            .RequireAuthorization();

        // GET /api/services
        group.MapGet("/", async (
            ITenantContext tenantContext,
            IServiceRepository repository,
            CancellationToken ct) =>
        {
            var services = await repository.GetByTenantAsync(tenantContext.TenantId, ct);
            return Results.Ok(services.Select(s => new ServiceDto(
                s.Id, s.Name, s.Description, s.DurationMinutes, s.Price, s.IsActive)));
        })
        .WithName("GetServices")
        .WithSummary("List all services for the current tenant")
        .Produces<IEnumerable<ServiceDto>>();

        // POST /api/services
        group.MapPost("/", async (
            CreateServiceRequest request,
            ITenantContext tenantContext,
            IServiceRepository repository,
            CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                return Results.BadRequest(new { Message = "Name is required." });

            if (request.DurationMinutes <= 0)
                return Results.BadRequest(new { Message = "Duration must be greater than zero." });

            if (request.Price < 0)
                return Results.BadRequest(new { Message = "Price cannot be negative." });

            var service = new Service(
                tenantContext.TenantId,
                request.Name.Trim(),
                request.DurationMinutes,
                request.Price,
                request.Description?.Trim());

            await repository.AddAsync(service, ct);
            await repository.SaveChangesAsync(ct);

            return Results.Created(
                $"/api/services/{service.Id}",
                new ServiceDto(service.Id, service.Name, service.Description,
                    service.DurationMinutes, service.Price, service.IsActive));
        })
        .WithName("CreateService")
        .WithSummary("Create a new service for the current tenant")
        .Produces<ServiceDto>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // DELETE /api/services/{id}
        group.MapDelete("/{id:guid}", async (
            Guid id,
            ITenantContext tenantContext,
            IServiceRepository repository,
            CancellationToken ct) =>
        {
            var service = await repository.GetByIdAndTenantAsync(id, tenantContext.TenantId, ct);
            if (service is null)
                return Results.NotFound();

            repository.Delete(service);
            await repository.SaveChangesAsync(ct);

            return Results.NoContent();
        })
        .WithName("DeleteService")
        .WithSummary("Delete a service")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status404NotFound);

        return app;
    }
}
