namespace Appointly.Domain.Entities;

public sealed class Tenant : BaseEntity
{
    public string Name { get; private set; }
    public string Slug { get; private set; }
    public string? Tagline { get; private set; }
    public string? ContactEmail { get; private set; }
    public string? Phone { get; private set; }
    public string? Address { get; private set; }
    public string? WorkingHours { get; private set; }
    public bool IsActive { get; private set; }

    private readonly List<User> _users = [];
    private readonly List<Service> _services = [];

    public IReadOnlyCollection<User> Users => _users.AsReadOnly();
    public IReadOnlyCollection<Service> Services => _services.AsReadOnly();

    private Tenant() : base()
    {
        Name = string.Empty;
        Slug = string.Empty;
    }

    public Tenant(string name, string slug, string? contactEmail = null) : base()
    {
        Name = name;
        Slug = slug.ToLowerInvariant();
        ContactEmail = contactEmail;
        IsActive = true;
    }

    public void Update(
        string name,
        string? tagline,
        string? contactEmail,
        string? phone,
        string? address,
        string? workingHours)
    {
        Name = name;
        Tagline = tagline;
        ContactEmail = contactEmail;
        Phone = phone;
        Address = address;
        WorkingHours = workingHours;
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
