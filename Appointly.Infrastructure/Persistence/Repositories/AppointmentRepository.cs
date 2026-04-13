using Appointly.Application.Appointments;
using Appointly.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Appointly.Infrastructure.Persistence.Repositories;

public sealed class AppointmentRepository : Repository<Appointment>, IAppointmentRepository
{
    public AppointmentRepository(AppDbContext context) : base(context) { }

    public async Task<Appointment?> GetByIdAndTenantAsync(Guid id, Guid tenantId, CancellationToken cancellationToken = default) =>
        await DbSet
            .FirstOrDefaultAsync(a => a.Id == id && a.TenantId == tenantId, cancellationToken);

    public async Task<IReadOnlyList<Appointment>> GetByTenantAsync(Guid tenantId, CancellationToken cancellationToken = default) =>
        await DbSet
            .Where(a => a.TenantId == tenantId)
            .OrderBy(a => a.StartTime)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Appointment>> GetByDateRangeAsync(Guid tenantId, DateTime from, DateTime to, CancellationToken cancellationToken = default) =>
        await DbSet
            .Where(a => a.TenantId == tenantId && a.StartTime >= from && a.StartTime < to)
            .OrderBy(a => a.StartTime)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Appointment>> GetByStaffAsync(Guid tenantId, Guid staffUserId, CancellationToken cancellationToken = default) =>
        await DbSet
            .Where(a => a.TenantId == tenantId && a.StaffUserId == staffUserId)
            .OrderBy(a => a.StartTime)
            .ToListAsync(cancellationToken);

    public async Task<bool> ExistsAsync(Guid id, Guid tenantId, CancellationToken cancellationToken = default) =>
        await DbSet
            .AnyAsync(a => a.Id == id && a.TenantId == tenantId, cancellationToken);
}
