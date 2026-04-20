# User Workflows by Role

## Operations User

**Typical Day-to-Day Workflow:**

1. **Login** → Lands on Dashboard showing pending/delayed order counts
2. **Create Order** → `/orders/new` → fills in order details, type, vendor, location → submits
   - Order created with status `Created`, stage `Order Intake`
   - Audit log entry automatically created
3. **Review Orders** → `/orders` → filters by status or department
4. **Advance Workflow** → Opens order → clicks "Advance Workflow" → selects `Operations Review` → adds notes
   - Order status updates to `Processing`
   - Workflow history entry added
5. **Cancel Order** → If needed, clicks "Cancel Order" on order detail page
   - Status changes to `Cancelled`, history entry added

---

## Warehouse User

1. **Login** → Dashboard shows active orders
2. **View Orders** → `/orders` → filter for orders in `Processing` or `Warehouse Planning` stage
3. **Advance Workflow** → Open order → advance to `Warehouse Planning`
4. **Create Shipment** → `/shipments` → click "New Shipment" → select order, set dispatch and delivery dates
5. **Update Shipment** → Change status from `Pending` → `Dispatched`

---

## Transport User

1. **Login** → Views orders in `Transport Coordination` stage
2. **View Shipments** → `/shipments` → filter by status `Dispatched`
3. **Update Shipment Status** → Change to `InTransit` when vehicle departs
4. **Delivery Confirmation** → Update shipment to `Delivered` on arrival
5. **Advance Workflow** → Advance order to `Finance Billing` stage

---

## Finance User

1. **Login** → Dashboard shows unpaid invoices and revenue this month
2. **Generate Invoice** → `/finance/invoices` → click "Generate Invoice" → select delivered shipment, enter amount
3. **Record Payment** → `/finance/payments` → click "Record Payment" → select pending invoice, enter amount and method
4. **Invoice auto-marks as Paid** when payment is recorded
5. **Export Reports** → `/reports` → download Excel or PDF for reconciliation
6. **View Audit Log** → `/audit` → verify no silent edits occurred

---

## Sales User

1. **Login** → Read-only dashboard showing order counts
2. **View Orders** → `/orders` → sees only: Order ID, Type, Status, Date, Vendor, Location
   - Cannot see internal notes, responsible department, or financial data
3. **Cannot create, update, or cancel** any order — no action buttons visible
4. **Cannot access** Finance, Workflow, Shipments, Reports, or Audit pages

---

## Management User

1. **Login** → Dashboard shows high-level aggregated stats (total, pending, delayed, completed this week/month)
2. **View Orders** → Read-only access to all orders
3. **View Reports** → `/reports` → export Excel/PDF for analysis
4. **View Audit Log** → `/audit` → compliance monitoring
5. **Cannot edit** any data — no create/update/cancel buttons visible

---

## Admin User

1. **Login** → Full access to everything
2. **Manage Users** → `/admin/users` → create users, assign roles, deactivate accounts
3. **Manage Vendors** → `/vendors` → add/edit/remove vendors
4. **Manage Locations** → `/locations` → add/edit/remove locations
5. **Full Order Access** → Can create, update, advance workflow, and cancel any order
6. **Full Finance Access** → Can generate invoices and record payments
7. **Full Audit Access** → Can view all audit entries
8. **Role Permissions Matrix** → `/admin/roles` → view read-only role-permission matrix
