using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.RegularExpressions;
using Appointly.Application.Auth;
using Appointly.Application.Auth.DTOs;
using Appointly.Domain.Entities;
using Appointly.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Appointly.Infrastructure.Auth;

public sealed class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly JwtSettings _jwtSettings;

    public AuthService(AppDbContext context, IOptions<JwtSettings> jwtSettings)
    {
        _context = context;
        _jwtSettings = jwtSettings.Value;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var emailLower = request.Email.ToLowerInvariant();

        var emailExists = await _context.Users
            .AnyAsync(u => u.Email == emailLower, cancellationToken);

        if (emailExists)
            throw new InvalidOperationException("A user with this email already exists.");

        var tenant = new Tenant(request.TenantName, GenerateSlug(request.TenantName));
        _context.Tenants.Add(tenant);

        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        var user = new User(tenant.Id, request.FirstName, request.LastName, emailLower, passwordHash, UserRole.Admin);
        _context.Users.Add(user);

        await _context.SaveChangesAsync(cancellationToken);

        var (token, expiresAt) = GenerateToken(user, tenant.Name);
        return new AuthResponse(token, expiresAt, user.Id, tenant.Id, user.Role.ToString(), user.Email, tenant.Name);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var emailLower = request.Email.ToLowerInvariant();

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == emailLower && u.IsActive, cancellationToken);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password.");

        var tenant = await _context.Tenants.FindAsync([user.TenantId], cancellationToken);
        var tenantName = tenant?.Name ?? string.Empty;

        var (token, expiresAt) = GenerateToken(user, tenantName);
        return new AuthResponse(token, expiresAt, user.Id, user.TenantId, user.Role.ToString(), user.Email, tenantName);
    }

    private (string Token, DateTime ExpiresAt) GenerateToken(User user, string tenantName)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSettings.Secret));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.ExpiryMinutes);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim("role", user.Role.ToString()),
            new Claim("tenant_id", user.TenantId.ToString()),
            new Claim("tenant_name", tenantName)
        };

        var token = new JwtSecurityToken(
            issuer: _jwtSettings.Issuer,
            audience: _jwtSettings.Audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    private static string GenerateSlug(string name) =>
        Regex.Replace(name.ToLowerInvariant().Trim(), @"[^a-z0-9]+", "-").Trim('-');
}
