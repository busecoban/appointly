using Appointly.Application.Common.Interfaces;
using Appointly.Domain.Entities;

namespace Appointly.Application.Appointments;

public interface IAppointmentRepository : IRepository<Appointment>
{
    Task<Appointment?> GetByIdAndTenantAsync(Guid id, Guid tenantId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Appointment>> GetByTenantAsync(Guid tenantId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Appointment>> GetByDateRangeAsync(Guid tenantId, DateTime from, DateTime to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Appointment>> GetByStaffAsync(Guid tenantId, Guid staffUserId, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, Guid tenantId, CancellationToken cancellationToken = default);
}
