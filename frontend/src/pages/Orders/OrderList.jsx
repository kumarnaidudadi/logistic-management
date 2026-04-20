import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleGuard from '../../components/RoleGuard';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { Plus, Eye, Calendar } from 'lucide-react';

const ORDER_TYPES = ['Standard', 'Express', 'Bulk', 'Fragile', 'Perishable', 'Oversized'];
const STATUSES = ['Created', 'Processing', 'Assigned', 'Dispatched', 'InTransit', 'Delayed', 'Delivered', 'Cancelled'];
const DEPARTMENTS = ['Operations', 'Warehouse', 'Transport', 'Finance', 'Sales'];

const INIT = { search: '', status: '', order_type: '', department: '', from: '', to: '' };

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INIT);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.department) params.department = filters.department;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      const res = await api.get('/orders', { params });
      setOrders(res.data);
      setError('');
    } catch { setError('Failed to load orders'); }
    finally { setLoading(false); }
  }, [filters.status, filters.department, filters.from, filters.to]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const filtered = orders.filter(o => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term ||
      String(o.order_id).includes(term) ||
      (o.order_details || '').toLowerCase().includes(term) ||
      (o.vendor_name || '').toLowerCase().includes(term);
    const matchType = !filters.order_type || o.order_type === filters.order_type;
    return matchSearch && matchType;
  });

  return (
    <AppShell title="Order Management">
      <div className="space-y-6">
        {/* Top Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-soft">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">All Active Orders</h2>
            <p className="text-sm text-text-secondary mt-1">
              Currently tracking <span className="text-primary font-bold">{filtered.length}</span> individual shipments.
            </p>
          </div>
          <RoleGuard allowedRoles={['Admin', 'Operations']}>
            <Link to="/orders/new">
              <Button leftIcon={<Plus size={18} />} variant="primary" size="lg">
                Create New Order
              </Button>
            </Link>
          </RoleGuard>
        </div>

        {/* Filters Section */}
        <div className="space-y-4">
          <FilterBar
            search={filters.search}
            onSearch={(v) => setFilters({...filters, search: v})}
            onClear={() => setFilters(INIT)}
            filters={[
              { key: 'status', label: 'All Statuses', value: filters.status, options: STATUSES },
              { key: 'order_type', label: 'All Types', value: filters.order_type, options: ORDER_TYPES },
              { key: 'department', label: 'All Departments', value: filters.department, options: DEPARTMENTS },
            ]}
            onFilter={(key, value) => setFilters({...filters, [key]: value})}
          />
          
          {/* Advanced Date Filters (Minimal Style) */}
          <div className="flex flex-wrap items-center gap-4 bg-bg-secondary/50 p-3 rounded-xl border border-border/50">
            <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-wider px-2">
              <Calendar size={14} /> 
              Date Range:
            </div>
            <input 
              type="date" 
              value={filters.from}
              onChange={(e) => setFilters({...filters, from: e.target.value})}
              className="px-3 py-1.5 text-xs bg-white border border-border rounded-lg focus:ring-2 focus:ring-primary/10 transition-all outline-none"
            />
            <span className="text-text-muted text-xs font-bold">to</span>
            <input 
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({...filters, to: e.target.value})}
              className="px-3 py-1.5 text-xs bg-white border border-border rounded-lg focus:ring-2 focus:ring-primary/10 transition-all outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Table List View */}
        <Card noPadding className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white !py-5">Order ID</th>
                  <th className="!bg-white">Details</th>
                  <th className="!bg-white">Service</th>
                  <th className="!bg-white">Status</th>
                  <th className="!bg-white">Dept</th>
                  <th className="!bg-white">Vendor</th>
                  <th className="!bg-white">Created At</th>
                  <th className="!bg-white text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan={8} className="py-6 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-24 text-text-muted italic bg-bg-secondary/20">
                      No matching orders found in the system.
                    </td>
                  </tr>
                ) : filtered.map(order => (
                  <tr key={order.order_id} className="group hover:bg-bg-secondary/30 transition-all">
                    <td className="font-mono text-xs font-bold text-primary px-6">#{order.order_id}</td>
                    <td className="max-w-[200px]">
                      <span className="truncate block font-medium text-text-primary" title={order.order_details}>
                        {order.order_details}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-bold uppercase text-text-secondary bg-gray-100 px-2.5 py-1 rounded-md">
                        {order.order_type || 'STD'}
                      </span>
                    </td>
                    <td><StatusBadge status={order.current_status} /></td>
                    <td className="text-text-secondary text-sm font-medium">{order.responsible_department || '—'}</td>
                    <td className="text-text-secondary text-sm italic">{order.vendor_name || 'Personal'}</td>
                    <td className="text-text-muted text-xs font-medium whitespace-nowrap">
                      {new Date(order.created_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="text-right px-6">
                      <Link to={`/orders/${order.order_id}`}>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="hover:bg-primary-light hover:text-primary rounded-full group-hover:shadow-sm"
                          leftIcon={<Eye size={14} />}
                        >
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary/30 border-t border-border flex justify-between items-center px-6">
             <span className="text-xs text-text-muted font-medium">Showing {filtered.length} of {orders.length} orders</span>
             <div className="flex gap-2">
               <Button variant="secondary" size="sm" disabled>Previous</Button>
               <Button variant="secondary" size="sm" disabled>Next</Button>
             </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default OrderList;
