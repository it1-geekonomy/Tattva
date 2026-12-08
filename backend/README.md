# NestJS Backend — Tattva

NestJS + TypeScript + PostgreSQL (Docker) + Prisma ORM + JWT Auth + Swagger.

## Stack

- **NestJS** (TypeScript)
- **PostgreSQL** via Docker (port `5440`)
- **Prisma ORM** (`prisma/schema.prisma`, migrations via Prisma Migrate)
- **JWT + Role-based Auth** (`ADMIN`)
- **Swagger** at `/api/docs`

## Getting started

### 1. Install

```bash
pnpm install
```

### 2. Env

```bash
cp .env.example .env
```

### 3. Postgres

Start the PostgreSQL database using the included docker-compose file:

```bash
docker compose up -d postgres
```

### 4. Prisma Client & Migrations

Apply existing migrations and generate the Prisma client:

```bash
pnpm run prisma:migrate:deploy
pnpm run prisma:generate
```

When you edit `prisma/schema.prisma` and need to create and apply a new migration:

```bash
pnpm run prisma:migrate:dev -- --name <change>
```

### 5. Seeding

```bash
pnpm run seed
```

Default credentials:
- Email: `admin@tattva.org` (or `ADMIN_EMAIL` in `.env`)
- Password: `Admin@123` (or `ADMIN_PASSWORD` in `.env`)

### 6. Run

```bash
pnpm run start:dev
```

- API: `http://localhost:6061/api`
- Swagger: `http://localhost:6061/api/docs`
- Health: `http://localhost:6061/api/health`
