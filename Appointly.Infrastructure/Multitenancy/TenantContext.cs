using Appointly.Application.Common.Interfaces;

namespace Appointly.Infrastructure.Multitenancy;

public sealed class TenantContext : ITenantContext
{
    private Guid _tenantId;

    public Guid TenantId => _tenantId;
    public bool HasTenant => _tenantId != Guid.Empty;

    public void SetTenantId(Guid tenantId) => _tenantId = tenantId;
}
