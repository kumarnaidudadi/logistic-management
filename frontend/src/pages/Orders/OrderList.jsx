import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleGuard from '../../components/RoleGuard';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Eye, Calendar, GitBranch } from 'lucide-react';

const ORDER_TYPES = ['Standard', 'Express', 'Bulk', 'Fragile', 'Perishable', 'Oversized'];
const STATUSES = ['Created', 'Processing', 'Assigned', 'Dispatched', 'InTransit', 'Delayed', 'Delivered', 'Completed', 'Cancelled'];
const DEPARTMENTS = ['Operations', 'Warehouse', 'Transport', 'Finance', 'Sales'];

const INIT = { search: '', status: '', order_type: '', department: '', from: '', to: '' };

const OrderList = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [advancingId, setAdvancingId] = useState(null);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INIT);
  const [showPending, setShowPending] = useState(user?.role !== 'Admin');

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

  useEffect(() => { 
    fetchOrders(); 
    api.get('/workflow/stages').then(res => setStages(res.data)).catch(() => {});
  }, [fetchOrders]);

  const handleQuickAdvance = async (orderId, targetStageName) => {
    if (targetStageName === 'COMPLETE_ORDER') {
      if (!window.confirm('Are you sure you want to mark this order as completed?')) return;
      setAdvancingId(orderId);
      try {
        await api.put(`/orders/${orderId}/complete`);
        toast.success('Order marked as Completed!');
        fetchOrders();
      } catch (err) { toast.error('Failed to complete order'); }
      finally { setAdvancingId(null); }
      return;
    }

    const stage = stages.find(s => s.stage_name === targetStageName);
    if (!stage) {
      toast.error('Workflow configuration not fully loaded');
      return;
    }
    setAdvancingId(orderId);
    try {
      await api.post('/workflow/update', {
        order_id: orderId,
        stage_id: stage.stage_id,
        notes: 'Advanced via Quick Action'
      });
      toast.success('Workflow advanced successfully!');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to advance workflow');
    } finally {
      setAdvancingId(null);
    }
  };

  const getNextActionInfo = (status, role) => {
    let step = 0;
    if (status === 'Created') step = 1;
    else if (status === 'Processing') step = 2;
    else if (status === 'Assigned') step = 3;
    else if (status === 'Dispatched' || status === 'InTransit') step = 4;
    else if (status === 'Delivered') step = 5;

    if (!step) return null;

    let eligible = false;
    if (step === 1 || step === 2) eligible = ['Admin', 'Operations'].includes(role);
    if (step === 3) eligible = ['Admin', 'Warehouse'].includes(role);
    if (step === 4) eligible = ['Admin', 'Transport'].includes(role);
    if (step === 5) eligible = ['Admin', 'Finance'].includes(role);

    if (!eligible) return null;

    const nextNames = {
      1: { name: 'Operations Review', short: 'Ops Review' },
      2: { name: 'Warehouse Planning', short: 'Warehouse' },
      3: { name: 'Transport Coordination', short: 'Transport' },
      4: { name: 'Finance Billing', short: 'Billing' },
      5: { name: 'COMPLETE_ORDER', short: 'Complete' }
    };

    return nextNames[step];
  };

  const pendingMap = {
    Operations: ['Created', 'Processing'],
    Warehouse: ['Assigned'],
    Transport: ['Dispatched', 'InTransit'],
    Finance: ['Delivered']
  };

  const filtered = orders.filter(o => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term ||
      String(o.order_id).includes(term) ||
      (o.order_details || '').toLowerCase().includes(term) ||
      (o.vendor_name || '').toLowerCase().includes(term);
    const matchType = !filters.order_type || o.order_type === filters.order_type;
    
    let matchPending = true;
    if (showPending && user?.role && user.role !== 'Admin') {
      const allowed = pendingMap[user.role] || [];
      matchPending = allowed.includes(o.current_status);
    }

    return matchSearch && matchType && matchPending;
  });

  return (
    <AppShell title="Order Management">
      <div className="space-y-6">
        {/* Top Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-soft">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">
              {showPending ? 'My Pending Queue' : 'All Active Orders'}
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Currently tracking <span className="text-primary font-bold">{filtered.length}</span> individual shipments.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user?.role !== 'Admin' && ['Operations', 'Warehouse', 'Transport', 'Finance'].includes(user?.role) && (
              <button
                onClick={() => setShowPending(!showPending)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border flex items-center gap-2 ${showPending ? 'bg-amber-100 text-amber-800 border-amber-300 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
              >
                {showPending ? 'View All Orders' : 'My Actionable Orders'}
              </button>
            )}
            <RoleGuard allowedRoles={['Admin', 'Operations']}>
              <Link to="/orders/new">
                <Button leftIcon={<Plus size={18} />} variant="primary" size="lg">
                  Create New Order
                </Button>
              </Link>
            </RoleGuard>
          </div>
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
                      <div className="flex items-center justify-end gap-2">
                        {(() => {
                          const action = getNextActionInfo(order.current_status, user?.role);
                          if (action) {
                            return (
                              <Button
                                variant="primary"
                                size="sm"
                                loading={advancingId === order.order_id}
                                disabled={advancingId === order.order_id}
                                onClick={() => handleQuickAdvance(order.order_id, action.name)}
                                leftIcon={<GitBranch size={13} />}
                                className="!py-1.5 !px-3 !text-xs whitespace-nowrap"
                              >
                                To {action.short}
                              </Button>
                            );
                          }
                          return null;
                        })()}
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
                      </div>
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
