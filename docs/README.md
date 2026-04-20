# LWMS — Logistics Workflow Management System

A production-ready internal web application for managing logistics operations, orders, shipments, finance, and workflows for a mid-sized Indian logistics company.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite) + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | PostgreSQL via Supabase |
| Auth | JWT (8h expiry) + bcrypt |
| HTTP Client | Axios |
| Export | ExcelJS + PDFKit |

## Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier works)
- npm 9+

## Setup Instructions

### 1. Database Setup
1. Create a new Supabase project at https://app.supabase.com
2. Go to **SQL Editor** → **New Query**
3. Copy the entire contents of `db.txt` and paste into the editor
4. Click **Run** — this creates all tables, indexes, and seed data

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env and fill in:
#   DATABASE_URL = Your Supabase connection string (Settings → Database → Connection string → URI)
#   JWT_SECRET   = Any long random string
npm install
npm run dev
```

The backend starts on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:5173`

## Default Admin Credentials

| Field | Value |
|---|---|
| Email | admin@lwms.com |
| Password | Admin@123 |

> **Note:** The default password hash in `db.txt` is for the string `password` (demo only). Create a proper admin user via the API for production:
> ```
> POST /api/users
> { "name": "System Admin", "email": "admin@lwms.com", "password": "YourSecurePassword", "role_id": 1 }
> ```

## Project Structure

```
lwms/
├── backend/           # Express API
│   ├── src/
│   │   ├── modules/   # Feature modules (auth, orders, workflow, etc.)
│   │   ├── middleware/ # JWT auth, RBAC, audit logger
│   │   └── config/    # DB connection
│   └── server.js
├── frontend/          # React + Vite app
│   └── src/
│       ├── pages/     # All page components
│       ├── components/ # Shared UI components
│       ├── context/    # AuthContext
│       ├── services/   # Axios API client
│       └── hooks/
├── db.txt             # Complete Supabase SQL schema
└── docs/              # Documentation
```

## Available API Endpoints

See `docs/api-reference.md` for the full list.

## User Roles

| Role | Description |
|---|---|
| Admin | Full system access |
| Operations | Create/manage orders |
| Warehouse | Warehouse planning and shipments |
| Transport | Transport coordination and delivery |
| Finance | Billing, invoices, payments, reports |
| Sales | Read-only order status view |
| Management | Dashboard, reports, and audit access |
