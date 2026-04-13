namespace Appointly.Domain.Entities;

public enum AppointmentStatus
{
    Pending,
    Confirmed,
    Cancelled,
    Completed,
    NoShow
}

public sealed class Appointment : BaseEntity
{
    public Guid TenantId { get; private set; }
    public Guid? ServiceId { get; private set; }
    public Guid? StaffUserId { get; private set; }

    public string ClientName { get; private set; }
    public string ClientEmail { get; private set; }
    public string? ClientPhone { get; private set; }

    public DateTime StartTime { get; private set; }
    public DateTime EndTime { get; private set; }

    public AppointmentStatus Status { get; private set; }
    public string? Notes { get; private set; }

    private Appointment() : base()
    {
        ClientName = string.Empty;
        ClientEmail = string.Empty;
    }

    public Appointment(
        Guid tenantId,
        Guid? serviceId,
        string clientName,
        string clientEmail,
        DateTime startTime,
        DateTime endTime,
        Guid? staffUserId = null,
        string? clientPhone = null,
        string? notes = null)
        : base()
    {
        TenantId = tenantId;
        ServiceId = serviceId;
        ClientName = clientName;
        ClientEmail = clientEmail.ToLowerInvariant();
        StartTime = startTime;
        EndTime = endTime;
        StaffUserId = staffUserId;
        ClientPhone = clientPhone;
        Notes = notes;
        Status = AppointmentStatus.Pending;
    }

    public void Confirm()
    {
        Status = AppointmentStatus.Confirmed;
        SetUpdatedAt();
    }

    public void Cancel()
    {
        Status = AppointmentStatus.Cancelled;
        SetUpdatedAt();
    }

    public void Complete()
    {
        Status = AppointmentStatus.Completed;
        SetUpdatedAt();
    }

    public void MarkNoShow()
    {
        Status = AppointmentStatus.NoShow;
        SetUpdatedAt();
    }

    public void Reschedule(DateTime startTime, DateTime endTime)
    {
        StartTime = startTime;
        EndTime = endTime;
        Status = AppointmentStatus.Pending;
        SetUpdatedAt();
    }

    public void UpdateNotes(string? notes)
    {
        Notes = notes;
        SetUpdatedAt();
    }

    public void AssignStaff(Guid staffUserId)
    {
        StaffUserId = staffUserId;
        SetUpdatedAt();
    }
}
