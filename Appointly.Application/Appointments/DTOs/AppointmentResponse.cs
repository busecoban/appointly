using Appointly.Domain.Entities;

namespace Appointly.Application.Appointments.DTOs;

public sealed record AppointmentResponse(
    Guid Id,
    Guid TenantId,
    Guid? ServiceId,
    Guid? StaffUserId,
    string ClientName,
    string ClientEmail,
    string? ClientPhone,
    DateTime StartTime,
    DateTime EndTime,
    string Status,
    string? Notes,
    DateTime CreatedAt,
    DateTime UpdatedAt)
{
    public static AppointmentResponse FromEntity(Appointment a) => new(
        a.Id,
        a.TenantId,
        a.ServiceId,
        a.StaffUserId,
        a.ClientName,
        a.ClientEmail,
        a.ClientPhone,
        a.StartTime,
        a.EndTime,
        a.Status.ToString(),
        a.Notes,
        a.CreatedAt,
        a.UpdatedAt);
}
