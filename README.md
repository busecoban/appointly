# Appointly

A white-label SaaS appointment booking platform built with Clean Architecture .NET 8 and React 19. Each business that signs up gets its own isolated tenant with a public-facing booking page at `/:slug`, a branded admin dashboard, and a fully managed service catalogue — all sharing one backend.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Multi-Tenant Design](#multi-tenant-design)
- [API Reference](#api-reference)
- [Running Locally](#running-locally)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

Appointly lets any service business (clinic, salon, consultancy) spin up a booking site in minutes. After registering:

- The business gets a **unique slug** (e.g. `my-clinic`) and a live public booking page at `http://localhost:5173/my-clinic`
- Clients can browse services and submit appointment requests — no account needed
- The admin dashboard lets the business manage its **service catalogue** and **appointment queue** (confirm / cancel bookings)
- All data is fully isolated per tenant — one database, zero data leakage between businesses

---

## Architecture

Appointly follows **Clean Architecture** with a strict dependency rule: outer layers depend on inner layers, never the reverse.

```
┌─────────────────────────────────────────────┐
│                  Appointly.API               │  ← Minimal API endpoints, middleware
│           (Presentation / Host layer)        │
├─────────────────────────────────────────────┤
│             Appointly.Application            │  ← Commands, queries, DTOs, interfaces
│              (Use-case layer)                │
├─────────────────────────────────────────────┤
│               Appointly.Domain               │  ← Entities, enums, business rules
│               (Domain layer)                 │
├─────────────────────────────────────────────┤
│            Appointly.Infrastructure          │  ← EF Core, JWT, repositories
│           (Infrastructure layer)             │
└─────────────────────────────────────────────┘
         ↕  HTTP / JSON
┌─────────────────────────────────────────────┐
│               appointly-web                  │  ← React 19 + TypeScript SPA
│            (Frontend / Client)               │
└─────────────────────────────────────────────┘
```

Key design decisions:

- **Minimal API** — endpoint groups replace controllers, keeping the host project thin
- **Repository pattern** — `IRepository<T>` generic base with per-aggregate extensions; EF Core is never referenced outside Infrastructure
- **Scoped `TenantContext`** — a custom middleware reads `tenant_id` from the JWT on every request and populates a scoped `ITenantContext`. All repository queries filter by `TenantId` automatically
- **JWT authentication** — `tenant_id` and `tenant_name` are embedded as custom claims so the frontend never needs a separate profile fetch
- **EF Core Fluent API** — all column constraints, indexes, and relationships are declared in `IEntityTypeConfiguration<T>` classes, not data annotations

---

## Tech Stack

### Backend
| Concern | Technology |
|---|---|
| Runtime | .NET 8 |
| API style | ASP.NET Core Minimal API |
| ORM | Entity Framework Core 8 |
| Database | PostgreSQL (via Npgsql) |
| Auth | JWT Bearer (`Microsoft.AspNetCore.Authentication.JwtBearer`) |
| Password hashing | BCrypt.Net-Next |
| API docs | Swagger / OpenAPI (Swashbuckle) |

### Frontend
| Concern | Technology |
|---|---|
| Framework | React 19 |
| Language | TypeScript 6 |
| Build tool | Vite 5 |
| Routing | React Router v7 |
| HTTP client | Axios |
| Styling | Tailwind CSS v3 |

---

## Project Structure

```
appointly/
│
├── Appointly.sln
│
├── Appointly.Domain/               # Pure domain — no dependencies
│   └── Entities/
│       ├── BaseEntity.cs           # Id, CreatedAt, UpdatedAt
│       ├── Tenant.cs               # Tenant aggregate root
│       ├── User.cs                 # Admin user (belongs to tenant)
│       ├── Service.cs              # Bookable service
│       └── Appointment.cs          # Appointment + status lifecycle
│
├── Appointly.Application/          # Use-case layer — depends only on Domain
│   ├── Common/Interfaces/
│   │   ├── IRepository.cs          # Generic base repository
│   │   └── ITenantContext.cs       # Tenant resolution contract
│   ├── Auth/                       # Register / login DTOs + service interface
│   ├── Appointments/               # Commands, queries, response DTOs
│   ├── Services/                   # Service CRUD DTOs + repository interface
│   └── Public/                     # Unauthenticated booking DTOs
│
├── Appointly.Infrastructure/       # EF Core, JWT, repos — depends on Application
│   ├── Auth/
│   │   ├── AuthService.cs          # Register, login, JWT generation
│   │   └── JwtSettings.cs
│   ├── Multitenancy/
│   │   └── TenantContext.cs        # Scoped, set by middleware per-request
│   ├── Persistence/
│   │   ├── AppDbContext.cs         # DbContext + audit timestamp hook
│   │   ├── Configurations/         # Fluent API entity configurations
│   │   └── Repositories/           # Generic + aggregate-specific repos
│   ├── Migrations/                 # EF Core migration history
│   └── Extensions/
│       └── InfrastructureServiceExtensions.cs  # DI wiring
│
├── Appointly.API/                  # Host project — depends on Infrastructure
│   ├── Endpoints/
│   │   ├── AuthEndpoints.cs        # POST /api/auth/register|login
│   │   ├── AppointmentEndpoints.cs # CRUD /api/appointments
│   │   ├── ServiceEndpoints.cs     # CRUD /api/services
│   │   └── PublicEndpoints.cs      # GET|POST /api/public/{slug}
│   ├── Middleware/
│   │   └── TenantMiddleware.cs     # Reads tenant_id claim → ITenantContext
│   └── Program.cs
│
└── appointly-web/                  # React SPA
    └── src/
        ├── components/
        │   ├── ui/                 # Button, Card, Input, Modal, Badge
        │   ├── CreateAppointmentModal.tsx
        │   └── CreateServiceModal.tsx
        ├── hooks/
        │   ├── useAuth.ts
        │   ├── useAppointments.ts
        │   └── useServices.ts
        ├── pages/
        │   ├── admin/              # LoginPage, RegisterPage, DashboardPage
        │   └── public/             # BookingPage (unauthenticated, slug-routed)
        ├── services/               # Axios wrappers (authService, appointmentService…)
        ├── types/index.ts          # Shared TypeScript interfaces
        └── lib/jwt.ts              # JWT claim helpers
```

---

## Multi-Tenant Design

Every resource in the database belongs to a `TenantId`. Isolation is enforced at the repository layer — queries always include a `WHERE TenantId = @tenantId` filter.

**Request lifecycle for an authenticated call:**

```
Client → JWT (contains tenant_id claim)
       → TenantMiddleware reads claim → TenantContext.SetTenantId()
       → Endpoint receives ITenantContext (scoped DI)
       → Repository filters all queries by TenantContext.TenantId
```

**Public booking (no auth required):**

```
Client → GET /api/public/{slug}     → resolve tenant by slug
       → POST /api/public/{slug}/appointments → create appointment under that tenant
```

The slug is a human-readable, lowercase identifier set at registration (e.g. `green-valley-clinic`). Clients never need to know a `TenantId` UUID.

---

## API Reference

All authenticated endpoints require `Authorization: Bearer <token>`.

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | — | Register a new business (creates tenant + admin user). Returns JWT. |
| `POST` | `/api/auth/login` | — | Login. Returns JWT. |

### Appointments — `/api/appointments`
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/appointments` | ✓ | List all appointments for the tenant. Accepts optional `from` / `to` query params. |
| `POST` | `/api/appointments` | ✓ | Create an appointment. |
| `PUT` | `/api/appointments/{id}/confirm` | ✓ | Confirm a pending appointment. |
| `DELETE` | `/api/appointments/{id}` | ✓ | Cancel an appointment. |

### Services — `/api/services`
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/services` | ✓ | List all services for the tenant. |
| `POST` | `/api/services` | ✓ | Create a service. |
| `DELETE` | `/api/services/{id}` | ✓ | Delete a service. |

### Public — `/api/public`
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/public/{slug}` | — | Get tenant profile + active services. |
| `POST` | `/api/public/{slug}/appointments` | — | Book an appointment (client-facing). |

Interactive docs are available at `http://localhost:5062/swagger` when running in Development.

---

## Running Locally

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)
- [Node.js 18+](https://nodejs.org/)
- [PostgreSQL 14+](https://www.postgresql.org/)
- [dotnet-ef CLI](https://learn.microsoft.com/en-us/ef/core/cli/dotnet) — `dotnet tool install --global dotnet-ef`

### 1. Database setup

```bash
# Create the development database
psql -U postgres -c "CREATE DATABASE appointly_dev;"
```

### 2. Backend setup

```bash
cd appointly/

# Restore dependencies
dotnet restore

# Apply all migrations
dotnet ef database update \
  --project Appointly.Infrastructure \
  --startup-project Appointly.API

# Run the API (listens on http://localhost:5062)
dotnet run --project Appointly.API
```

The API starts with Swagger UI at `http://localhost:5062/swagger`.

**Configuration** — `Appointly.API/appsettings.Development.json` is used automatically in the dev environment. The defaults match the setup above. To override the connection string or JWT secret, edit that file or set environment variables:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=appointly_dev;Username=postgres;Password=postgres"
  },
  "Jwt": {
    "Secret": "dev-super-secret-key-change-in-production-min32chars!"
  }
}
```

### 3. Frontend setup

```bash
cd appointly-web/

# Install dependencies
npm install

# Create your local env file
cp .env.example .env
# .env contains: VITE_API_URL=http://localhost:5062

# Start the dev server (http://localhost:5173)
npm run dev
```

### 4. First run

1. Open `http://localhost:5173/admin/register`
2. Register your business — choose a slug (e.g. `my-salon`)
3. You are redirected to your Admin Dashboard
4. Add services via **+ Add Service**
5. Your public booking page is live at `http://localhost:5173/my-salon`

---

## Screenshots

> _Coming soon — screenshots will be added after the first production deployment._

| Admin Dashboard | Public Booking Page | Add Service Modal |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Booking](docs/screenshots/booking.png) | ![Add Service](docs/screenshots/add-service.png) |

---

## Roadmap

| Status | Feature |
|---|---|
| ✅ | Multi-tenant registration and JWT auth |
| ✅ | Service catalogue management |
| ✅ | Appointment booking (admin + public) |
| ✅ | Appointment status lifecycle (Pending → Confirmed / Cancelled / Completed / NoShow) |
| ✅ | White-label public booking page per tenant |
| 🔲 | Email notifications (booking confirmation, reminders) |
| 🔲 | Tenant profile editor (logo, tagline, contact info, working hours) |
| 🔲 | Staff management and appointment assignment |
| 🔲 | Calendar view for appointments |
| 🔲 | Online payments (Stripe integration) |
| 🔲 | Rescheduling flow (client self-service) |
| 🔲 | Analytics dashboard (booking trends, revenue) |
| 🔲 | iOS and Android apps (React Native) |
| 🔲 | Custom domain per tenant |

---

## License

MIT © Buse Çoban
