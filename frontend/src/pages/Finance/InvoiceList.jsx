import React, { useState, useEffect, useCallback } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Receipt, IndianRupee, Filter, ChevronRight, X } from 'lucide-react';

const INV_STATUSES = ['Pending', 'Paid', 'Overdue'];
const INIT = { search: '', status: '', from: '', to: '', minAmount: '', maxAmount: '' };

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ shipment_id: '', amount: '' });

  const set = k => v => setFilters(f => ({ ...f, [k]: v }));

  const fetchAll = useCallback(async () => {
    try {
      const [i, s] = await Promise.all([api.get('/finance/invoices'), api.get('/shipments')]);
      setInvoices(i.data);
      setShipments(s.data);
    } catch { toast.error('Connection failed'); }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  const toDate = (d) => d ? d.split('T')[0] : '';

  const filtered = invoices.filter(inv => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term || String(inv.invoice_id).includes(term) || String(inv.shipment_id).includes(term) || String(inv.order_id || '').includes(term);
    const matchStatus = !filters.status || inv.status === filters.status;
    const genDate = toDate(inv.generated_date);
    const matchFrom = !filters.from || genDate >= filters.from;
    const matchTo = !filters.to || genDate <= filters.to;
    const matchMin = !filters.minAmount || Number(inv.amount) >= Number(filters.minAmount);
    const matchMax = !filters.maxAmount || Number(inv.amount) <= Number(filters.maxAmount);
    return matchSearch && matchStatus && matchFrom && matchTo && matchMin && matchMax;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/finance/invoices', form);
      toast.success('Invoice generated');
      setShowCreate(false);
      setForm({ shipment_id: '', amount: '' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.error || 'Generation failed'); }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/finance/invoices/${id}`, { status });
      toast.success('Invoice marked as ' + status);
      fetchAll();
    } catch { toast.error('Update failed'); }
  };

  const totalPending = filtered.filter(i => i.status === 'Pending').reduce((s, i) => s + Number(i.amount), 0);
  const totalPaid = filtered.filter(i => i.status === 'Paid').reduce((s, i) => s + Number(i.amount), 0);

  return (
    <AppShell title="Finance & Billing">
      <div className="space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatMiniCard label="Active Invoices" value={filtered.length} icon={<Receipt size={16} />} color="text-primary" bg="bg-primary/5" />
          <StatMiniCard label="Pending Volume" value={`₹${totalPending.toLocaleString('en-IN')}`} icon={<IndianRupee size={16} />} color="text-amber-600" bg="bg-amber-50" />
          <StatMiniCard label="Total Collected" value={`₹${totalPaid.toLocaleString('en-IN')}`} icon={<IndianRupee size={16} />} color="text-emerald-600" bg="bg-emerald-50" />
        </div>

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">Ledger Management</h2>
            <p className="text-sm text-text-secondary mt-1">Audit and generate billing for all carrier operations.</p>
          </div>
          <Button 
            onClick={() => setShowCreate(!showCreate)} 
            leftIcon={showCreate ? <X size={18} /> : <Plus size={18} />}
            variant={showCreate ? 'secondary' : 'primary'}
          >
            {showCreate ? 'Close Form' : 'Generate New Invoice'}
          </Button>
        </div>

        {/* Create Invoice Card */}
        {showCreate && (
          <Card title="Invoice Generation" className="animate-fade-in border-primary/20 bg-primary-light/10">
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select 
                label="Target Shipment"
                value={form.shipment_id} 
                onChange={e => setForm({...form, shipment_id: e.target.value})} 
                required
                placeholder="Choose a shipment..."
                options={shipments.map(s => ({ value: s.shipment_id, label: `Shipment #${s.shipment_id} (Ord #${s.order_id})` }))}
              />
              <Input 
                label="Billing Amount (₹)" 
                type="number" 
                step="0.01" 
                min="0" 
                placeholder="0.00"
                value={form.amount} 
                onChange={e => setForm({...form, amount: e.target.value})} 
                required 
              />
              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Confirm Generation</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Advanced Filters */}
        <div className="space-y-4">
          <FilterBar 
            search={filters.search}
            onSearch={set('search')}
            placeholder="Invoice ID, Ship ID..."
            filters={[{ key: 'status', label: 'All Statuses', value: filters.status, options: INV_STATUSES }]}
            onFilter={(k, v) => set(k)(v)}
            onClear={() => setFilters(INIT)}
          />
          
          <div className="flex flex-wrap items-center gap-6 bg-white p-4 rounded-xl border border-border shadow-sm text-sm">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black uppercase text-text-muted tracking-widest">Date From:</span>
              <input type="date" value={filters.from} onChange={e => set('from')(e.target.value)} className="text-xs bg-bg-secondary border border-border rounded-md px-2 py-1 outline-none" />
              <span className="text-[10px] font-black uppercase text-text-muted tracking-widest">To:</span>
              <input type="date" value={filters.to} onChange={e => set('to')(e.target.value)} className="text-xs bg-bg-secondary border border-border rounded-md px-2 py-1 outline-none" />
            </div>
            <div className="hidden lg:block w-px h-6 bg-border" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black uppercase text-text-muted tracking-widest">Value (₹):</span>
              <input type="number" placeholder="Min" value={filters.minAmount} onChange={e => set('minAmount')(e.target.value)} className="w-20 text-xs bg-bg-secondary border border-border rounded-md px-2 py-1 outline-none" />
              <input type="number" placeholder="Max" value={filters.maxAmount} onChange={e => set('maxAmount')(e.target.value)} className="w-20 text-xs bg-bg-secondary border border-border rounded-md px-2 py-1 outline-none" />
            </div>
          </div>
        </div>

        {/* Main List */}
        <Card noPadding className="overflow-hidden mb-10">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Invoice #</th>
                  <th className="!bg-white">Shipment Info</th>
                  <th className="!bg-white">Amount</th>
                  <th className="!bg-white">Current Status</th>
                  <th className="!bg-white">Date Issued</th>
                  <th className="!bg-white text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                   [...Array(4)].map((_, i) => <tr key={i}><td colSpan={6} className="py-6 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>)
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="py-20 text-center text-text-muted italic bg-bg-secondary/10">No invoice records found in current ledger.</td></tr>
                ) : (
                  filtered.map(inv => (
                    <tr key={inv.invoice_id} className="hover:bg-bg-secondary/40 transition-all">
                      <td className="px-6 py-5 font-bold text-primary text-sm tracking-tight">#{inv.invoice_id}</td>
                      <td className="text-text-secondary text-sm font-medium">
                        Shipment <span className="text-text-primary font-bold">#{inv.shipment_id}</span>
                        <div className="text-[10px] text-text-muted uppercase">Ord #{inv.order_id}</div>
                      </td>
                      <td className="text-text-primary font-extrabold text-sm">₹{Number(inv.amount).toLocaleString('en-IN')}</td>
                      <td><StatusBadge status={inv.status} /></td>
                      <td className="text-text-muted text-xs font-medium">
                        {inv.generated_date ? new Date(inv.generated_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </td>
                      <td className="px-6 text-right">
                        <select 
                          value={inv.status} 
                          onChange={e => handleStatusUpdate(inv.invoice_id, e.target.value)}
                          className="text-xs font-bold text-text-secondary bg-white border border-border rounded-md px-2 py-2 hover:border-primary transition-all cursor-pointer shadow-sm outline-none"
                        >
                          {INV_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary/30 border-t border-border px-6">
             <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Audit Ledger Footer · Total Entries: {filtered.length}</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

const StatMiniCard = ({ label, value, icon, color, bg }) => (
  <div className="bg-white border border-border rounded-2xl p-6 flex items-center gap-4 shadow-soft">
    <div className={`w-10 h-10 rounded-xl ${bg} ${color} flex items-center justify-center shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{label}</p>
      <h4 className="text-xl font-black text-text-primary mt-0.5">{value}</h4>
    </div>
  </div>
);

export default InvoiceList;
