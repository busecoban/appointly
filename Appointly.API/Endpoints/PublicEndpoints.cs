using Appointly.Application.Appointments.Commands;
using Appointly.Application.Appointments.DTOs;
using Appointly.Application.Public.DTOs;
using Appointly.Domain.Entities;
using Appointly.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Appointly.API.Endpoints;

public static class PublicEndpoints
{
    public static IEndpointRouteBuilder MapPublicEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/public")
            .WithTags("Public")
            .AllowAnonymous();

        // GET /api/public/{slug}
        group.MapGet("/{slug}", async (
            string slug,
            AppDbContext db,
            CancellationToken ct) =>
        {
            var tenant = await db.Tenants
                .Include(t => t.Services)
                .FirstOrDefaultAsync(
                    t => t.Slug == slug.ToLowerInvariant() && t.IsActive, ct);

            if (tenant is null)
                return Results.NotFound(new { Message = "Tenant not found." });

            var services = tenant.Services
                .Where(s => s.IsActive)
                .OrderBy(s => s.Name)
                .Select(s => new ServiceResponse(
                    s.Id, s.Name, s.Description, s.DurationMinutes, s.Price))
                .ToList();

            return Results.Ok(new PublicTenantResponse(
                tenant.Name,
                tenant.Slug,
                tenant.Tagline,
                tenant.ContactEmail,
                tenant.Phone,
                tenant.Address,
                tenant.WorkingHours,
                services));
        })
        .WithName("GetPublicTenant")
        .WithSummary("Get tenant info and active services by slug")
        .Produces<PublicTenantResponse>()
        .Produces(StatusCodes.Status404NotFound);

        // POST /api/public/{slug}/appointments
        group.MapPost("/{slug}/appointments", async (
            string slug,
            CreateAppointmentCommand command,
            AppDbContext db,
            CancellationToken ct) =>
        {
            var tenant = await db.Tenants
                .FirstOrDefaultAsync(
                    t => t.Slug == slug.ToLowerInvariant() && t.IsActive, ct);

            if (tenant is null)
                return Results.NotFound(new { Message = "Tenant not found." });

            var appointment = new Appointment(
                tenant.Id,
                command.ServiceId,
                command.ClientName,
                command.ClientEmail,
                command.StartTime,
                command.EndTime,
                command.StaffUserId,
                command.ClientPhone,
                command.Notes);

            db.Appointments.Add(appointment);
            await db.SaveChangesAsync(ct);

            return Results.Created(
                $"/api/public/{slug}/appointments/{appointment.Id}",
                AppointmentResponse.FromEntity(appointment));
        })
        .WithName("PublicCreateAppointment")
        .WithSummary("Book an appointment without authentication")
        .Produces<AppointmentResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status404NotFound)
        .Produces(StatusCodes.Status400BadRequest);

        return app;
    }
}
