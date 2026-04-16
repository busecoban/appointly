using System.ComponentModel.DataAnnotations;

namespace Appointly.Application.Services.DTOs;

public sealed record CreateServiceRequest(
    [Required, MaxLength(200)] string Name,
    int DurationMinutes,
    decimal Price,
    [MaxLength(1000)] string? Description = null);
