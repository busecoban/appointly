namespace Appointly.Domain.Entities;

public sealed class Service : BaseEntity
{
    public Guid TenantId { get; private set; }
    public string Name { get; private set; }
    public string? Description { get; private set; }

    /// <summary>Duration of the service in minutes.</summary>
    public int DurationMinutes { get; private set; }

    public decimal Price { get; private set; }
    public bool IsActive { get; private set; }

    private Service() : base()
    {
        Name = string.Empty;
    }

    public Service(Guid tenantId, string name, int durationMinutes, decimal price, string? description = null)
        : base()
    {
        TenantId = tenantId;
        Name = name;
        DurationMinutes = durationMinutes;
        Price = price;
        Description = description;
        IsActive = true;
    }

    public void Update(string name, int durationMinutes, decimal price, string? description)
    {
        Name = name;
        DurationMinutes = durationMinutes;
        Price = price;
        Description = description;
        SetUpdatedAt();
    }

    public void Deactivate()
    {
        IsActive = false;
        SetUpdatedAt();
    }

    public void Activate()
    {
        IsActive = true;
        SetUpdatedAt();
    }
}
