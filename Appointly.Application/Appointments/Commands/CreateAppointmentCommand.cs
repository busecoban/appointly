namespace Appointly.Application.Appointments.Commands;

public sealed record CreateAppointmentCommand(
    Guid? ServiceId,
    string ClientName,
    string ClientEmail,
    DateTime StartTime,
    DateTime EndTime,
    Guid? StaffUserId = null,
    string? ClientPhone = null,
    string? Notes = null);
