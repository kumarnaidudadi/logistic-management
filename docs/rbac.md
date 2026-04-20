# Role-Permission Matrix

✅ = Allowed | — = Not Allowed

| Permission | Admin | Operations | Warehouse | Transport | Finance | Sales | Management |
|---|---|---|---|---|---|---|---|
| `order:create` | ✅ | ✅ | — | — | — | — | — |
| `order:read` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `order:update` | ✅ | ✅ | — | — | — | — | — |
| `order:cancel` | ✅ | ✅ | — | — | — | — | — |
| `workflow:update` | ✅ | ✅ | ✅ | ✅ | — | — | — |
| `workflow:read` | ✅ | ✅ | ✅ | ✅ | — | — | ✅ |
| `shipment:read` | ✅ | — | ✅ | ✅ | ✅* | — | — |
| `shipment:manage` | ✅ | — | ✅ | ✅ | — | — | — |
| `finance:read` | ✅ | — | — | — | ✅ | — | ✅ |
| `finance:manage` | ✅ | — | — | — | ✅ | — | — |
| `report:export` | ✅ | — | — | — | ✅ | — | ✅ |
| `dashboard:view` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `audit:read` | ✅ | — | — | — | ✅ | — | ✅ |
| `user:manage` | ✅ | — | — | — | — | — | — |
| `role:manage` | ✅ | — | — | — | — | — | — |
| `vendor:manage` | ✅ | ✅ | — | — | — | — | — |
| `location:manage` | ✅ | ✅ | — | — | — | — | — |

> *Finance has **read-only** shipment access (GET only) — needed to populate the shipment dropdown when generating invoices. Finance cannot create or update shipments.

## Data Visibility Rules

| Data Type | Admin | Operations | Warehouse | Transport | Finance | Sales | Management |
|---|---|---|---|---|---|---|---|
| Order internal details | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Financial invoices/payments | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ (read-only aggregate) |
| Audit log | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| User accounts | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

## Sales Role Data Restrictions

When a Sales user fetches orders, the response excludes:
- `order_details` (internal text)
- `responsible_department`
- `created_by` / `created_by_name`
- `workflow_history`

Only visible: `order_id`, `order_type`, `current_status`, `created_date`, `vendor_name`, `location_name`
