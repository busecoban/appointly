namespace Appointly.Domain.Entities;

public enum UserRole
{
    Admin,
    Staff
}

public sealed class User : BaseEntity
{
    public Guid TenantId { get; private set; }
    public string FirstName { get; private set; }
    public string LastName { get; private set; }
    public string Email { get; private set; }
    public string PasswordHash { get; private set; }
    public UserRole Role { get; private set; }
    public bool IsActive { get; private set; }

    public string FullName => $"{FirstName} {LastName}";

    private User() : base()
    {
        FirstName = string.Empty;
        LastName = string.Empty;
        Email = string.Empty;
        PasswordHash = string.Empty;
    }

    public User(Guid tenantId, string firstName, string lastName, string email, string passwordHash, UserRole role = UserRole.Staff)
        : base()
    {
        TenantId = tenantId;
        FirstName = firstName;
        LastName = lastName;
        Email = email.ToLowerInvariant();
        PasswordHash = passwordHash;
        Role = role;
        IsActive = true;
    }

    public void SetPasswordHash(string passwordHash)
    {
        PasswordHash = passwordHash;
        SetUpdatedAt();
    }

    public void Update(string firstName, string lastName, UserRole role)
    {
        FirstName = firstName;
        LastName = lastName;
        Role = role;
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
