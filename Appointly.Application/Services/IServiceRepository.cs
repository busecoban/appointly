using Appointly.Application.Common.Interfaces;
using Appointly.Domain.Entities;

namespace Appointly.Application.Services;

public interface IServiceRepository : IRepository<Service>
{
    Task<IReadOnlyList<Service>> GetByTenantAsync(Guid tenantId, CancellationToken cancellationToken = default);
    Task<Service?> GetByIdAndTenantAsync(Guid id, Guid tenantId, CancellationToken cancellationToken = default);
}
