import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import RoleGuard from './components/RoleGuard';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import OrderList from './pages/Orders/OrderList';
import OrderDetail from './pages/Orders/OrderDetail';
import CreateOrder from './pages/Orders/CreateOrder';
import WorkflowTracker from './pages/Workflow/WorkflowTracker';
import ShipmentList from './pages/Shipments/ShipmentList';
import InvoiceList from './pages/Finance/InvoiceList';
import PaymentList from './pages/Finance/PaymentList';
import VendorList from './pages/Vendors/VendorList';
import LocationList from './pages/Locations/LocationList';
import ReportsPage from './pages/Reports/ReportsPage';
import AuditLog from './pages/Audit/AuditLog';
import UserManagement from './pages/Admin/UserManagement';
import RoleManagement from './pages/Admin/RoleManagement';

const ALL = ['Admin', 'Operations', 'Warehouse', 'Transport', 'Finance', 'Sales', 'Management'];

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: '#ffffff', color: '#111827', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', fontSize: '14px', borderRadius: '12px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

          {/* Orders */}
          <Route path="/orders" element={<PrivateRoute><OrderList /></PrivateRoute>} />
          <Route path="/orders/new" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Operations']} fallback={<Navigate to="/orders" replace />}>
                <CreateOrder />
              </RoleGuard>
            </PrivateRoute>
          } />
          <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />

          {/* Workflow */}
          <Route path="/workflow" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Operations', 'Warehouse', 'Transport']} fallback={<Navigate to="/dashboard" replace />}>
                <WorkflowTracker />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Shipments */}
          <Route path="/shipments" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Warehouse', 'Transport']} fallback={<Navigate to="/dashboard" replace />}>
                <ShipmentList />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Finance */}
          <Route path="/finance/invoices" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Finance']} fallback={<Navigate to="/dashboard" replace />}>
                <InvoiceList />
              </RoleGuard>
            </PrivateRoute>
          } />
          <Route path="/finance/payments" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Finance']} fallback={<Navigate to="/dashboard" replace />}>
                <PaymentList />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Vendors & Locations */}
          <Route path="/vendors" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Operations']} fallback={<Navigate to="/dashboard" replace />}>
                <VendorList />
              </RoleGuard>
            </PrivateRoute>
          } />
          <Route path="/locations" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Operations']} fallback={<Navigate to="/dashboard" replace />}>
                <LocationList />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Reports */}
          <Route path="/reports" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Finance', 'Management']} fallback={<Navigate to="/dashboard" replace />}>
                <ReportsPage />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Audit */}
          <Route path="/audit" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin', 'Finance', 'Management']} fallback={<Navigate to="/dashboard" replace />}>
                <AuditLog />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Admin */}
          <Route path="/admin/users" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin']} fallback={<Navigate to="/dashboard" replace />}>
                <UserManagement />
              </RoleGuard>
            </PrivateRoute>
          } />
          <Route path="/admin/roles" element={
            <PrivateRoute>
              <RoleGuard allowedRoles={['Admin']} fallback={<Navigate to="/dashboard" replace />}>
                <RoleManagement />
              </RoleGuard>
            </PrivateRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
