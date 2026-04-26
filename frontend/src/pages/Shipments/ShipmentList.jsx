import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Truck, Calendar, X } from 'lucide-react';

const STATUSES = ['Pending', 'Dispatched', 'InTransit', 'Delivered', 'Failed'];
const INIT = { search: '', status: '', from: '', to: '' };

const ShipmentList = () => {
  const [shipments, setShipments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ order_id: '', dispatch_date: '', delivery_date: '' });
  const [creating, setCreating] = useState(false);

  const set = k => v => setFilters(f => ({ ...f, [k]: v }));

  const fetchAll = useCallback(async () => {
    try {
      const [s, o] = await Promise.all([api.get('/shipments'), api.get('/orders')]);
      setShipments(s.data);
      setOrders(o.data.filter(o => !['Cancelled', 'Delivered'].includes(o.current_status)));
    } catch (error) {
       toast.error('Failed to load data');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  const toDate = (d) => d ? d.split('T')[0] : '';

  const filtered = shipments.filter(s => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term || String(s.shipment_id).includes(term) || String(s.order_id).includes(term);
    const matchStatus = !filters.status || s.shipment_status === filters.status;
    const dispDate = toDate(s.dispatch_date);
    const matchFrom = !filters.from || dispDate >= filters.from;
    const matchTo = !filters.to || dispDate <= filters.to;
    return matchSearch && matchStatus && matchFrom && matchTo;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (form.dispatch_date && form.delivery_date && new Date(form.delivery_date) < new Date(form.dispatch_date)) {
      return toast.error('Delivery date cannot be before dispatch date');
    }
    setCreating(true);
    try {
      await api.post('/shipments', form);
      toast.success('Shipment created successfully');
      setShowCreate(false);
      setForm({ order_id: '', dispatch_date: '', delivery_date: '' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.error || 'Creation failed'); }
    finally { setCreating(false); }
  };

  const handleUpdateStatus = async (id, shipment_status) => {
    try {
      await api.put(`/shipments/${id}`, { shipment_status });
      toast.success('Shipment status updated');
      fetchAll();
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <AppShell title="Shipments">
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-soft">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-light flex items-center justify-center text-primary">
              <Truck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-text-primary">Dispatch Management</h2>
              <p className="text-sm text-text-secondary mt-1">
                Managing <span className="font-bold text-primary">{filtered.length}</span> active carrier shipments.
              </p>
            </div>
          </div>
          <Button 
            onClick={() => setShowCreate(!showCreate)}
            variant={showCreate ? 'secondary' : 'primary'}
            leftIcon={showCreate ? <X size={18} /> : <Plus size={18} />}
          >
            {showCreate ? 'Close Form' : 'New Shipment'}
          </Button>
        </div>

        {/* Creation Form (SaaS Style) */}
        {showCreate && (
          <Card title="Register New Shipment" className="animate-fade-in ring-2 ring-primary/5">
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Select 
                  label="Select Order"
                  value={form.order_id} 
                  onChange={e => setForm({...form, order_id: e.target.value})} 
                  required
                  placeholder="Choose an order..."
                  options={orders.map(o => ({ value: o.order_id, label: `#${o.order_id} — ${o.order_details?.substring(0, 30)}...` }))}
                />
                <Input 
                  label="Dispatch Date" 
                  type="date" 
                  value={form.dispatch_date} 
                  onChange={e => setForm({...form, dispatch_date: e.target.value})} 
                  required
                />
                <Input 
                  label="Expected Delivery" 
                  type="date" 
                  min={form.dispatch_date} 
                  value={form.delivery_date} 
                  onChange={e => setForm({...form, delivery_date: e.target.value})} 
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" loading={creating} variant="primary">Register Shipment</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Filters */}
        <div className="space-y-4">
          <FilterBar 
            search={filters.search}
            onSearch={set('search')}
            placeholder="ID, Order #..."
            filters={[
              { key: 'status', label: 'All Statuses', value: filters.status, options: STATUSES }
            ]}
            onFilter={(k, v) => set(k)(v)}
            onClear={() => setFilters(INIT)}
          />

          <div className="flex flex-wrap items-center gap-4 bg-bg-secondary/50 p-3 rounded-xl border border-border/50">
            <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-[0.1em] px-2 border-r border-border h-4">
              <Calendar size={12} /> Timeline
            </div>
            <div className="flex items-center gap-3">
              <input type="date" value={filters.from} onChange={(e) => set('from')(e.target.value)} className="px-2 py-1 text-xs bg-white border border-border rounded outline-none focus:ring-1 focus:ring-primary/20" />
              <span className="text-text-muted text-[10px] font-bold uppercase">To</span>
              <input type="date" value={filters.to} onChange={(e) => set('to')(e.target.value)} className="px-2 py-1 text-xs bg-white border border-border rounded outline-none focus:ring-1 focus:ring-primary/20" />
            </div>
          </div>
        </div>

        {/* Table List */}
        <Card noPadding className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Shipment ID</th>
                  <th className="!bg-white">Ref. Order</th>
                  <th className="!bg-white">Status</th>
                  <th className="!bg-white">Dispatch</th>
                  <th className="!bg-white">Exp. Delivery</th>
                  <th className="!bg-white text-right">Instant Update</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}><td colSpan={6} className="py-6 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-20 text-text-muted italic bg-bg-secondary/10">No carrier records match the current view.</td></tr>
                ) : (
                  filtered.map(s => (
                    <tr key={s.shipment_id} className="hover:bg-bg-secondary/30 transition-all">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-primary">#{s.shipment_id}</td>
                      <td className="font-semibold text-text-secondary text-sm">
                        <Link to={`/orders/${s.order_id}`} className="text-primary hover:underline">
                          #{s.order_id}
                        </Link>
                      </td>
                      <td><StatusBadge status={s.shipment_status} /></td>
                      <td className="text-text-secondary text-sm font-medium">
                        {s.dispatch_date ? new Date(s.dispatch_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
                      </td>
                      <td className="text-text-secondary text-sm font-medium">
                        {s.delivery_date ? new Date(s.delivery_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
                      </td>
                      <td className="px-6 text-right">
                        <select 
                          value={s.shipment_status} 
                          onChange={e => handleUpdateStatus(s.shipment_id, e.target.value)}
                          className="text-xs font-semibold bg-white border border-border rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/10 cursor-pointer shadow-sm hover:border-text-muted transition-all"
                        >
                          {STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary/30 border-t border-border px-6">
             <span className="text-xs text-text-muted font-semibold tracking-wide uppercase">Records Found: {filtered.length}</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default ShipmentList;
