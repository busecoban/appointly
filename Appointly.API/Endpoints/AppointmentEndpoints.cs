using Appointly.Application.Appointments;
using Appointly.Application.Appointments.Commands;
using Appointly.Application.Appointments.DTOs;
using Appointly.Application.Appointments.Queries;
using Appointly.Application.Common.Interfaces;
using Appointly.Domain.Entities;

namespace Appointly.API.Endpoints;

public static class AppointmentEndpoints
{
    public static IEndpointRouteBuilder MapAppointmentEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/appointments")
            .WithTags("Appointments")
            .RequireAuthorization();

        // GET /api/appointments?from=...&to=...
        group.MapGet("/", async (
            ITenantContext tenantContext,
            IAppointmentRepository repository,
            DateTime? from,
            DateTime? to,
            CancellationToken ct) =>
        {
            var query = new GetAppointmentsQuery(from, to);

            var appointments = query.From.HasValue && query.To.HasValue
                ? await repository.GetByDateRangeAsync(tenantContext.TenantId, query.From.Value, query.To.Value, ct)
                : await repository.GetByTenantAsync(tenantContext.TenantId, ct);

            return Results.Ok(appointments.Select(AppointmentResponse.FromEntity));
        })
        .WithName("GetAppointments")
        .WithSummary("List appointments for the current tenant")
        .Produces<IEnumerable<AppointmentResponse>>();

        // POST /api/appointments
        group.MapPost("/", async (
            CreateAppointmentCommand command,
            ITenantContext tenantContext,
            IAppointmentRepository repository,
            CancellationToken ct) =>
        {
            var appointment = new Appointment(
                tenantContext.TenantId,
                command.ServiceId,
                command.ClientName,
                command.ClientEmail,
                command.StartTime,
                command.EndTime,
                command.StaffUserId,
                command.ClientPhone,
                command.Notes);

            await repository.AddAsync(appointment, ct);
            await repository.SaveChangesAsync(ct);

            return Results.Created(
                $"/api/appointments/{appointment.Id}",
                AppointmentResponse.FromEntity(appointment));
        })
        .WithName("CreateAppointment")
        .WithSummary("Create a new appointment")
        .Produces<AppointmentResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/appointments/{id}/confirm
        group.MapPut("/{id:guid}/confirm", async (
            Guid id,
            ITenantContext tenantContext,
            IAppointmentRepository repository,
            CancellationToken ct) =>
        {
            var appointment = await repository.GetByIdAndTenantAsync(id, tenantContext.TenantId, ct);
            if (appointment is null)
                return Results.NotFound();

            appointment.Confirm();
            repository.Update(appointment);
            await repository.SaveChangesAsync(ct);

            return Results.NoContent();
        })
        .WithName("ConfirmAppointment")
        .WithSummary("Confirm a pending appointment")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status404NotFound);

        // DELETE /api/appointments/{id}
        group.MapDelete("/{id:guid}", async (
            Guid id,
            ITenantContext tenantContext,
            IAppointmentRepository repository,
            CancellationToken ct) =>
        {
            var appointment = await repository.GetByIdAndTenantAsync(id, tenantContext.TenantId, ct);
            if (appointment is null)
                return Results.NotFound();

            appointment.Cancel();
            repository.Update(appointment);
            await repository.SaveChangesAsync(ct);

            return Results.NoContent();
        })
        .WithName("CancelAppointment")
        .WithSummary("Cancel an appointment")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status404NotFound);

        return app;
    }
}
