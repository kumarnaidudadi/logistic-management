# API Reference

All routes are prefixed with `/api`. All protected routes require:
`Authorization: Bearer <JWT_TOKEN>`

---

## Auth

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| POST | `/api/auth/login` | No | — | `{email, password}` | `{token, user}` |
| POST | `/api/auth/logout` | Yes | All | — | `{message}` |
| GET | `/api/auth/me` | Yes | All | — | `{user_id, name, email, role_name}` |

---

## Users (Admin only)

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| GET | `/api/users` | Yes | Admin | — | `[users]` |
| GET | `/api/users/roles` | Yes | Admin | — | `[roles]` |
| POST | `/api/users` | Yes | Admin | `{name, email, phone, password, role_id}` | `{user}` |
| PUT | `/api/users/:id` | Yes | Admin | `{name?, email?, role_id?, is_active?}` | `{user}` |
| DELETE | `/api/users/:id` | Yes | Admin | — | `{message, user}` |

---

## Orders

| Method | Path | Auth | Roles | Query/Body | Response |
|---|---|---|---|---|---|
| GET | `/api/orders` | Yes | All | `?status=&department=&delayed=true&from=&to=` | `[orders]` |
| GET | `/api/orders/:id` | Yes | All | — | `{order, workflow_history}` |
| POST | `/api/orders` | Yes | Admin, Operations | `{order_details, order_type, responsible_department, vendor_id, location_id}` | `{order}` 201 |
| PUT | `/api/orders/:id` | Yes | Admin, Operations, Warehouse, Transport | `{order_details?, order_type?, responsible_department?, vendor_id?, location_id?}` | `{order}` |
| PUT | `/api/orders/:id/cancel` | Yes | Admin, Operations | — | `{order}` |

---

## Workflow

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| GET | `/api/workflow/stages` | Yes | All except Sales | — | `[stages]` |
| POST | `/api/workflow/update` | Yes | Admin, Operations, Warehouse, Transport | `{order_id, stage_id, notes}` | `{order_id, stage_id, new_status}` |
| GET | `/api/workflow/history/:orderId` | Yes | All except Sales | — | `[history entries]` |

---

## Shipments

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| GET | `/api/shipments` | Yes | Admin, Warehouse, Transport | `?status=` | `[shipments]` |
| GET | `/api/shipments/:id` | Yes | Admin, Warehouse, Transport | — | `{shipment}` |
| POST | `/api/shipments` | Yes | Admin, Warehouse, Transport | `{order_id, dispatch_date, delivery_date}` | `{shipment}` 201 |
| PUT | `/api/shipments/:id` | Yes | Admin, Warehouse, Transport | `{shipment_status, dispatch_date?, delivery_date?}` | `{shipment}` |

---

## Finance

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| GET | `/api/finance/invoices` | Yes | Admin, Finance | `?status=` | `[invoices]` |
| GET | `/api/finance/invoices/:id` | Yes | Admin, Finance | — | `{invoice}` |
| POST | `/api/finance/invoices` | Yes | Admin, Finance | `{shipment_id, amount}` | `{invoice}` 201 |
| PUT | `/api/finance/invoices/:id` | Yes | Admin, Finance | `{status}` | `{invoice}` |
| GET | `/api/finance/payments` | Yes | Admin, Finance | `?invoice_id=` | `[payments]` |
| POST | `/api/finance/payments` | Yes | Admin, Finance | `{invoice_id, payment_amount, payment_method}` | `{payment}` 201 |

---

## Vendors

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| GET | `/api/vendors` | Yes | Admin, Operations | — | `[vendors]` |
| POST | `/api/vendors` | Yes | Admin, Operations | `{vendor_name, contact_email, contact_phone, address}` | `{vendor}` 201 |
| PUT | `/api/vendors/:id` | Yes | Admin, Operations | `{vendor_name?, contact_email?, contact_phone?, address?}` | `{vendor}` |
| DELETE | `/api/vendors/:id` | Yes | Admin, Operations | — | `{vendor}` |

---

## Locations

| Method | Path | Auth | Roles | Body | Response |
|---|---|---|---|---|---|
| GET | `/api/locations` | Yes | Admin, Operations | — | `[locations]` |
| POST | `/api/locations` | Yes | Admin, Operations | `{location_name, region, address}` | `{location}` 201 |
| PUT | `/api/locations/:id` | Yes | Admin, Operations | `{location_name?, region?, address?}` | `{location}` |
| DELETE | `/api/locations/:id` | Yes | Admin, Operations | — | `{location}` |

---

## Dashboard

| Method | Path | Auth | Roles | Response |
|---|---|---|---|---|
| GET | `/api/dashboard/summary` | Yes | All | `{totalOrders, pendingOrders, delayedOrders, completedThisWeek, completedThisMonth, recentOrders, shipmentsByStatus, [unpaidInvoices, revenueThisMonth for Finance/Admin]}` |

---

## Audit Log

| Method | Path | Auth | Roles | Query | Response |
|---|---|---|---|---|---|
| GET | `/api/audit` | Yes | Admin, Finance, Management | `?entity_type=&performed_by=&from=&to=` | `[audit_logs]` |
| GET | `/api/audit/:entityType/:entityId` | Yes | Admin, Finance, Management | — | `[audit_logs]` |

---

## Reports

| Method | Path | Auth | Roles | Response |
|---|---|---|---|---|
| GET | `/api/reports/orders/excel` | Yes | Admin, Finance, Management | `.xlsx` file download |
| GET | `/api/reports/orders/pdf` | Yes | Admin, Finance, Management | `.pdf` file download |
| GET | `/api/reports/finance/excel` | Yes | Admin, Finance, Management | `.xlsx` file download |

---

## Error Response Format

All errors return consistent JSON:
```json
{ "error": "Error message here", "code": 404 }
```

| Code | Meaning |
|---|---|
| 400 | Bad Request — missing or invalid fields |
| 401 | Unauthorized — missing or invalid JWT |
| 403 | Forbidden — insufficient role |
| 404 | Not Found — record doesn't exist |
| 409 | Conflict — duplicate unique value |
| 500 | Internal Server Error |
