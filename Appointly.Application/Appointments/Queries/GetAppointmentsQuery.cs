namespace Appointly.Application.Appointments.Queries;

public sealed record GetAppointmentsQuery(
    DateTime? From = null,
    DateTime? To = null);
