# LWMS — Change Audit Log
> All changes recorded in this session, formatted as GitHub-style commits.
> Format: `[type] scope: description`
> Types: `feat` = new feature | `fix` = bug fix | `refactor` = code improvement | `docs` = documentation | `chore` = config/tooling

---

## Session: 2026-04-12 → 2026-04-13

---

### Commit 1
```
feat(docs): scaffold full documentation suite
```
**Files changed:**
- `docs/README.md` — Setup guide, credentials, project structure
- `docs/backend-guide.md` — How to add new API modules with full code template
- `docs/frontend-guide.md` — How to add new pages with full code template
- `docs/user-workflows.md` — Day-to-day workflows for all 7 roles
- `docs/api-reference.md` — Complete API reference table (all routes, auth, roles, body, response)
- `docs/rbac.md` — Role-permission matrix and data visibility rules

---

### Commit 2
```
feat(auth): add self-registration endpoint POST /api/auth/register
```
**Files changed:**
- `backend/src/modules/auth/auth.service.js` — Added `register()` function: duplicate email check, bcrypt hash, defaults to Sales role, auto-login JWT
- `backend/src/modules/auth/auth.controller.js` — Added `register` handler with server-side validation (required fields, passwords match, min 6 chars)
- `backend/src/modules/auth/auth.routes.js` — Exposed `POST /register` as public route (no auth required)

**Behaviour:**
- Self-registered accounts get **Sales** role by default (least privilege)
- On success, returns same `{token, user}` shape as login (auto-login after register)
- Audit log entry created on every registration

---

### Commit 3
```
feat(auth): redesign Login page with Sign In / Create Account tabs
```
**Files changed:**
- `frontend/src/pages/Login.jsx` — Full rewrite with:
  - Shared `Field` component to avoid duplicate input markup
  - Tabbed interface: **Sign In** | **Create Account**
  - Register form: Full Name, Email, Phone, Password, Confirm Password
  - Info banner explaining Sales role default
  - Client-side validation (passwords match, min length)
  - Footer link to toggle between tabs
  - Auto-redirect to `/dashboard` on successful registration

---

### Commit 4
```
fix(db): add startup guard and URL validation to prevent cryptic "Invalid URL" 500s
```
**Files changed:**
- `backend/src/config/db.js` — Added:
  - Startup check: exits with clear error if `DATABASE_URL` is missing or still contains `[PASSWORD]`/`[PROJECT-REF]` placeholders
  - URL format validation before passing to `pg`
  - `ssl: { rejectUnauthorized: false }` always on (required for Supabase)
  - Connection/idle timeout configuration
  - Pool error event handler (logs, doesn't crash process)

---

### Commit 5
```
fix(api): improve global error handler to surface pg connection errors as 503
```
**Files changed:**
- `backend/src/app.js` — Extended error handler to catch:
  - `ECONNREFUSED`, `ETIMEDOUT`, `ENOTFOUND` → 503 "Database unavailable"
  - `Invalid URL` message from pg → 503 with actionable message
  - `28P01` (pg auth failure), `3D000` (database not found) → 503
  - `23505` (unique violation) → 409
  - `23503` (foreign key violation) → 400

---

### Commit 6
```
fix(rbac): give Finance read-only access to shipments (was 403, blocked invoice creation)
```
**Files changed:**
- `backend/src/modules/shipments/shipments.routes.js` — Split single `SHIPMENT_ROLES` into:
  - `READ_ROLES = ['Admin','Warehouse','Transport','Finance']` — applied to `GET /` and `GET /:id`
  - `MANAGE_ROLES = ['Admin','Warehouse','Transport']` — applied to `POST /` and `PUT /:id`
- `docs/rbac.md` — Added `shipment:read` row to permission matrix with `*` footnote explaining Finance read-only rationale

**Why:** Finance needs to list shipments to populate the "Select shipment" dropdown when generating invoices. They should not be able to create or update shipments.

---

### Commit 7
```
feat(db): add shipment:read permission and assign to Finance, Warehouse, Transport
```
**Files changed:**
- `db.txt` — Updated seed data:
  - Added `('shipment:read', 'Read-only view of shipments')` to permissions table
  - Warehouse seed now includes `'shipment:read', 'shipment:manage'`
  - Transport seed now includes `'shipment:read', 'shipment:manage'`
  - Finance seed now includes `'shipment:read'` (NOT `shipment:manage`)
  - Fixed misleading comment on admin seed password (hash is for `'password'`, not `'Admin@123'`)

**Patch SQL to run on existing DB (if already deployed):**
```sql
INSERT INTO permissions (permission_code, description)
VALUES ('shipment:read', 'Read-only view of shipments')
ON CONFLICT (permission_code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name IN ('Admin','Finance','Warehouse','Transport')
  AND p.permission_code = 'shipment:read'
ON CONFLICT DO NOTHING;
```

---

### Commit 8
```
feat(ui): add shared Filters component library
```
**Files changed:**
- `frontend/src/components/Filters.jsx` — New shared component library:
  - `SearchInput` — text input with search icon
  - `SelectFilter` — styled dropdown for enum filters
  - `DateInput` — date picker with optional label
  - `ClearFilters` — only renders when at least 1 filter is active
  - `FilterCount` — blue badge showing number of active filters

---

### Commit 9
```
feat(orders): add full search + filter panel to Order List
```
**Files changed:**
- `frontend/src/pages/Orders/OrderList.jsx` — Full rewrite with:
  - Always-visible search bar (by ID, details, vendor, location)
  - Collapsible filter panel (Filters button with active count badge)
  - Status filter (Created/Processing/Assigned/Dispatched/InTransit/Delayed/Delivered/Cancelled)
  - Order Type filter (Standard/Express/Bulk/Fragile/Perishable/Oversized)
  - Department filter (Operations/Warehouse/Transport/Finance/Sales)
  - Date range filter (From → To, server-side)
  - Result count ("Showing X of Y")
  - Skeleton loading rows
  - "No orders match your filters" empty state

---

### Commit 10
```
feat(shipments): add search + filter panel to Shipment List
```
**Files changed:**
- `frontend/src/pages/Shipments/ShipmentList.jsx` — Full rewrite with:
  - Search by Shipment ID or Order ID
  - Collapsible filter panel
  - Status filter (Pending/Dispatched/InTransit/Delivered/Failed)
  - Dispatch Date range filter
  - Delivery date validation: `min={form.dispatch_date}` on date input + toast error if violated

---

### Commit 11
```
feat(finance): add search + filter panels to Invoice and Payment pages
```
**Files changed:**
- `frontend/src/pages/Finance/InvoiceList.jsx` — Full rewrite with:
  - Summary cards: Total Invoices | Pending Amount (₹) | Collected (₹)
  - Search by Invoice ID / Shipment ID / Order ID
  - Status filter (Pending/Paid/Overdue)
  - Date range filter (Generated date)
  - Amount range filter (₹Min / ₹Max)
- `frontend/src/pages/Finance/PaymentList.jsx` — Full rewrite with:
  - Summary cards: Total Records | Total Collected (filtered)
  - Search by Payment ID / Invoice ID / method
  - Payment Method filter (Bank Transfer/NEFT/RTGS/UPI/Cheque/Cash)
  - Date range filter
  - Amount range filter (₹Min / ₹Max)

---

### Commit 12
```
feat(vendors): add full-text search to Vendor and Location pages
```
**Files changed:**
- `frontend/src/pages/Vendors/VendorList.jsx` — Full rewrite with:
  - Search across name, email, phone, address (all fields)
  - Result count display
- `frontend/src/pages/Locations/LocationList.jsx` — Full rewrite with:
  - Search across name, region, address
  - Region dropdown filter (North/South/East/West/Central)
  - Colored region badges in table

---

### Commit 13
```
feat(audit): add full filter panel to Audit Log
```
**Files changed:**
- `frontend/src/pages/Audit/AuditLog.jsx` — Full rewrite with:
  - Search by entity, description, user name
  - Entity Type filter (orders/users/shipments/invoices/payments/vendors/locations/workflow)
  - Action Type filter (CREATE/UPDATE/DELETE/LOGIN/LOGOUT) with colored badges
  - Date range filter
  - Filter panel open by default (filtering is primary use on this page)

---

### Commit 14
```
feat(users): add search + role + status filters to User Management
```
**Files changed:**
- `frontend/src/pages/Admin/UserManagement.jsx` — Full rewrite with:
  - Search by name, email, phone
  - Role filter (dynamically populated from `/api/users/roles`)
  - Status filter (Active / Inactive)
  - Result count display

---

### Commit 15
```
fix(shipments): filters not applying + raw ISO dates in table
```
**Files changed:**
- `frontend/src/pages/Shipments/ShipmentList.jsx` — Two bugs fixed:
  1. `filtered` array only checked `search`; `status`, `from`, `to` were sent as server params but backend doesn't filter by date → moved all filtering 100% client-side
  2. `dispatch_date`/`delivery_date` displayed as `2026-04-23T18:30:00.000Z` → now formatted with `.toLocaleDateString('en-IN')`
  3. Added `toDate()` helper: `d.split('T')[0]` strips time component before date comparison

---

### Commit 16
```
fix(finance): same filter + date display bugs as shipments
```
**Files changed:**
- `frontend/src/pages/Finance/InvoiceList.jsx`:
  - `fetchAll` no longer sends date/status params to server (client-side only)
  - Added `toDate()` helper for ISO date stripping
  - `filtered` now correctly applies `status`, `from`, `to`, `minAmount`, `maxAmount`
  - `generated_date` formatted with `.toLocaleDateString('en-IN')`
- `frontend/src/pages/Finance/PaymentList.jsx`:
  - Added `toDate()` helper
  - `payment_date` comparison now uses `toDate()` for correct ISO stripping
  - `payment_date` formatted with `.toLocaleDateString('en-IN')`

**Root cause:** PostgreSQL returns DATE columns as ISO 8601 timestamps (`"2026-04-11T18:30:00.000Z"`). Comparing this directly to a filter string like `"2026-04-11"` fails silently because the strings don't match character-for-character after position 10.

---

## Summary Table

| # | Type | Scope | Impact |
|---|---|---|---|
| 1 | docs | all | Full documentation suite (6 files) |
| 2 | feat | auth | Self-registration backend endpoint |
| 3 | feat | auth | Login page tabbed UI (Sign In + Register) |
| 4 | fix | db | Startup guard, meaningful error on bad DATABASE_URL |
| 5 | fix | api | pg errors → proper 503 instead of 500 |
| 6 | fix | rbac | Finance: shipment read-only access (was 403) |
| 7 | feat | db | shipment:read permission in schema + seed |
| 8 | feat | ui | Shared Filters component library |
| 9 | feat | orders | Search + 4 filter types |
| 10 | feat | shipments | Search + status + date filters |
| 11 | feat | finance | Search + status + date + amount filters |
| 12 | feat | vendors | Search + region filter |
| 13 | feat | audit | Search + entity/action/date filters |
| 14 | feat | users | Search + role + status filters |
| 15 | fix | shipments | Client-side filter logic + date formatting |
| 16 | fix | finance | Client-side filter logic + date formatting |
