# 4IR Work Log

A Daily Work Logging Web App to replace unstructured WhatsApp reporting with organized, auditable work logs.

## Features

- **User Roles**: Admin, User, and Audit roles with appropriate access controls
- **Daily Work Logging**: Users can submit detailed daily work logs
- **Department & Project Management**: Admins can organize work by departments and projects
- **Audit Dashboard**: View and filter all logs across the organization
- **Modern UI**: Beautiful dark-themed interface with Tailwind CSS

## Tech Stack

- **Backend**: Node.js + Express.js + TypeScript
- **Database**: Neon PostgreSQL with Drizzle ORM
- **Frontend**: Next.js 14 + React + TypeScript
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js 18+ installed
- A Neon PostgreSQL database (free at [neon.tech](https://neon.tech))

## Quick Start

### 1. Clone and Setup

```bash
cd 4IR-work-log
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DATABASE_URL=postgresql://user:pass@host.neon.tech/database?sslmode=require
JWT_SECRET=your-super-secret-key-change-this
PORT=3001
```

### 3. Database Setup

```bash
# Push schema to database
npm run db:push

# Seed with test data
npm run db:seed
```

### 4. Start Backend

```bash
npm run dev
```

Backend runs at: `http://localhost:3001`

### 5. Frontend Setup (new terminal)

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Start development server
npm run dev
```

Frontend runs at: `http://localhost:3000`

## Test Accounts

After running the seed script, you can login with:

| Email | Password | Role |
|-------|----------|------|
| admin@4ir.com | password123 | Admin |
| john@4ir.com | password123 | User |
| sarah@4ir.com | password123 | User |
| audit@4ir.com | password123 | Audit |

## Project Structure

```
4IR-work-log/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── index.ts      # Database connection
│   │   │   ├── schema.ts     # Drizzle schema
│   │   │   └── seed.ts       # Seed data
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   └── role.middleware.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── departments.routes.ts
│   │   │   ├── projects.routes.ts
│   │   │   ├── users.routes.ts
│   │   │   └── logs.routes.ts
│   │   ├── utils/
│   │   │   └── jwt.utils.ts
│   │   └── index.ts          # Express app
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── admin/        # Admin pages
    │   │   ├── audit/        # Audit dashboard
    │   │   ├── dashboard/    # User dashboard
    │   │   ├── login/
    │   │   └── register/
    │   ├── components/
    │   │   └── layout/
    │   ├── lib/
    │   │   ├── api.ts        # API client
    │   │   └── auth.ts       # Auth utilities
    │   └── types/
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Departments (Admin only)
- `GET /api/departments` - List all
- `POST /api/departments` - Create
- `PUT /api/departments/:id` - Update
- `DELETE /api/departments/:id` - Delete

### Projects (Admin only)
- `GET /api/projects` - List all
- `POST /api/projects` - Create
- `PUT /api/projects/:id` - Update
- `DELETE /api/projects/:id` - Delete

### Users (Admin only)
- `GET /api/users` - List all
- `PUT /api/users/:id` - Update role/department
- `DELETE /api/users/:id` - Delete

### Work Logs
- `GET /api/logs` - List all (Admin/Audit)
- `GET /api/logs/my` - List own logs (User)
- `POST /api/logs` - Create log
- `PUT /api/logs/:id` - Update log
- `DELETE /api/logs/:id` - Delete log

## Database Schema

```
┌─────────────────┐       ┌─────────────────┐
│   departments   │       │     users       │
├─────────────────┤       ├─────────────────┤
│ id (PK)         │◄──────│ department_id   │
│ name            │       │ id (PK)         │
│ created_at      │       │ name            │
└─────────────────┘       │ email           │
        │                 │ password        │
        │                 │ role            │
        ▼                 └─────────────────┘
┌─────────────────┐               │
│    projects     │               │
├─────────────────┤               │
│ id (PK)         │               │
│ name            │               │
│ department_id   │               │
│ created_at      │               │
└─────────────────┘               │
        │                         │
        ▼                         ▼
┌────────────────────────────────────┐
│              logs                  │
├────────────────────────────────────┤
│ id (PK)                            │
│ user_id (FK)                       │
│ project_id (FK)                    │
│ day                                │
│ tasks_worked_on                    │
│ tools_used                         │
│ output                             │
│ proof_link                         │
│ challenges                         │
│ next_action                        │
│ created_at                         │
└────────────────────────────────────┘
```

## License

MIT
