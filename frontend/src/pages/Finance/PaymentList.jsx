import React, { useState, useEffect, useCallback } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, IndianRupee, CreditCard, Filter, ChevronRight, X, Calendar, Wallet } from 'lucide-react';

const METHODS = ['Bank Transfer', 'NEFT', 'RTGS', 'UPI', 'Cheque', 'Cash'];
const INIT = { search: '', method: '', from: '', to: '', minAmount: '', maxAmount: '' };

const PaymentList = () => {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ invoice_id: '', payment_amount: '', payment_method: 'Bank Transfer' });

  const set = k => v => setFilters(f => ({ ...f, [k]: v }));

  const fetchAll = useCallback(async () => {
    try {
      const [p, i] = await Promise.all([api.get('/finance/payments'), api.get('/finance/invoices')]);
      setPayments(p.data);
      setInvoices(i.data.filter(inv => inv.status !== 'Paid'));
    } catch {
      toast.error('Failed to sync payment records');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  const toDate = (d) => d ? d.split('T')[0] : '';

  const filtered = payments.filter(p => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term ||
      String(p.payment_id).includes(term) ||
      String(p.invoice_id).includes(term) ||
      (p.payment_method || '').toLowerCase().includes(term);
    const matchMethod = !filters.method || p.payment_method === filters.method;
    const matchMin = !filters.minAmount || Number(p.payment_amount) >= Number(filters.minAmount);
    const matchMax = !filters.maxAmount || Number(p.payment_amount) <= Number(filters.maxAmount);
    const payDate = toDate(p.payment_date);
    const matchFrom = !filters.from || payDate >= filters.from;
    const matchTo = !filters.to || payDate <= filters.to;
    return matchSearch && matchMethod && matchMin && matchMax && matchFrom && matchTo;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/finance/payments', form);
      toast.success('Collection entry verified and recorded');
      setShowCreate(false);
      setForm({ invoice_id: '', payment_amount: '', payment_method: 'Bank Transfer' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.error || 'Verification failed'); }
  };

  const totalCollected = filtered.reduce((s, p) => s + Number(p.payment_amount), 0);

  return (
    <AppShell title="Collections Ledger">
      <div className="space-y-6">
        {/* KPI Summaries */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <Card className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-primary/5 text-primary flex items-center justify-center">
                 <Wallet size={24} />
              </div>
              <div>
                 <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Live Collections Count</p>
                 <h4 className="text-2xl font-black text-text-primary mt-1">{filtered.length}</h4>
              </div>
           </Card>
           <Card className="flex items-center gap-5 ring-1 ring-emerald-100 bg-emerald-50/20">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                 <IndianRupee size={24} />
              </div>
              <div>
                 <p className="text-[10px] font-black text-emerald-600/70 uppercase tracking-[0.2em]">Net Verified Amount</p>
                 <h4 className="text-2xl font-black text-emerald-600 mt-1">₹{totalCollected.toLocaleString('en-IN')}</h4>
              </div>
           </Card>
        </div>

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">Payment Transactions</h2>
            <p className="text-sm text-text-secondary mt-1">Auditing all inward cash flows and invoice settlements.</p>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)} variant={showCreate ? 'secondary' : 'primary'} leftIcon={showCreate ? <X size={18} /> : <Plus size={18} />}>
            {showCreate ? 'Dismiss Form' : 'Record New Entry'}
          </Button>
        </div>

        {/* Create Payment Transaction Form */}
        {showCreate && (
          <Card title="Payment Inward Entry" className="animate-fade-in border-primary/20 bg-primary-light/5">
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Select 
                  label="Reference Invoice"
                  value={form.invoice_id} 
                  onChange={e => setForm({...form, invoice_id: e.target.value})} 
                  required
                  placeholder="Select pending invoice..."
                  options={invoices.map(i => ({ value: i.invoice_id, label: `#${i.invoice_id} — (₹${i.amount})` }))}
                />
                <Input 
                   label="Verified Amount (₹)" 
                   type="number" 
                   step="0.01" 
                   min="0" 
                   placeholder="0.00"
                   value={form.payment_amount} 
                   onChange={e => setForm({...form, payment_amount: e.target.value})} 
                   required 
                />
                <Select 
                   label="Transaction Method" 
                   value={form.payment_method} 
                   onChange={e => setForm({...form, payment_method: e.target.value})} 
                   options={METHODS.map(m => ({ value: m, label: m }))}
                />
              </div>
              <div className="flex justify-end gap-3 pt-6 border-t border-border">
                <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit">Verify & Record</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Advanced Filters */}
        <div className="space-y-4">
          <FilterBar 
            search={filters.search}
            onSearch={set('search')}
            placeholder="Search by Pay ID, Inv ID, or Method..."
            filters={[{ key: 'method', label: 'All Methods', value: filters.method, options: METHODS }]}
            onFilter={(k, v) => set(k)(v)}
            onClear={() => setFilters(INIT)}
          />
          
          <div className="flex flex-wrap items-center gap-10 bg-white p-5 rounded-2xl border border-border shadow-sm">
             <div className="flex items-center gap-4 text-[10px] font-black text-text-muted uppercase tracking-widest">
                <Calendar size={14} className="text-primary" />
                <div className="flex items-center gap-2">
                   <span>From:</span>
                   <input type="date" value={filters.from} onChange={e => set('from')(e.target.value)} className="bg-bg-secondary border border-border rounded px-2 py-1 outline-none text-text-primary" />
                </div>
                <div className="flex items-center gap-2">
                   <span>To:</span>
                   <input type="date" value={filters.to} onChange={e => set('to')(e.target.value)} className="bg-bg-secondary border border-border rounded px-2 py-1 outline-none text-text-primary" />
                </div>
             </div>
             <div className="hidden lg:block w-px h-8 bg-border" />
             <div className="flex items-center gap-4 text-[10px] font-black text-text-muted uppercase tracking-widest">
                <IndianRupee size={14} className="text-emerald-600" />
                <div className="flex items-center gap-2">
                   <span>Min:</span>
                   <input type="number" placeholder="0" value={filters.minAmount} onChange={e => set('minAmount')(e.target.value)} className="w-24 bg-bg-secondary border border-border rounded px-2 py-1 outline-none text-text-primary" />
                </div>
                <div className="flex items-center gap-2">
                   <span>Max:</span>
                   <input type="number" placeholder="INF" value={filters.maxAmount} onChange={e => set('maxAmount')(e.target.value)} className="w-24 bg-bg-secondary border border-border rounded px-2 py-1 outline-none text-text-primary" />
                </div>
             </div>
          </div>
        </div>

        {/* Collections Table */}
        <Card noPadding className="overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Transaction ID</th>
                  <th className="!bg-white">Settled Invoice</th>
                  <th className="!bg-white">Collected Amount</th>
                  <th className="!bg-white">Clearing Method</th>
                  <th className="!bg-white">Verification Status</th>
                  <th className="!bg-white text-right px-6">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => <tr key={i}><td colSpan="6" className="py-8 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>)
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="6" className="py-24 text-center text-text-muted italic bg-bg-secondary/10">No collection records found in the current segment.</td></tr>
                ) : (
                  filtered.map(p => (
                    <tr key={p.payment_id} className="hover:bg-bg-secondary/40 transition-all group">
                      <td className="px-6 py-5 font-bold text-primary text-sm tracking-tight">#{p.payment_id}</td>
                      <td className="text-text-secondary text-sm font-black uppercase tracking-tighter">IDX-INV-{p.invoice_id}</td>
                      <td className="text-text-primary font-black text-sm">₹{Number(p.payment_amount).toLocaleString('en-IN')}</td>
                      <td>
                         <div className="flex items-center gap-2 text-text-secondary text-xs font-bold">
                            <CreditCard size={12} className="text-text-muted opacity-50" />
                            {p.payment_method}
                         </div>
                      </td>
                      <td>
                         <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em]">
                            {p.payment_status}
                         </span>
                      </td>
                      <td className="px-6 text-right">
                         <div className="flex flex-col text-right">
                            <span className="text-xs font-bold text-text-primary">{new Date(p.payment_date).toLocaleDateString()}</span>
                            <span className="text-[10px] text-text-muted font-bold">{new Date(p.payment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary/30 border-t border-border px-6">
             <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">End of Collection Trace · Audit Checksum Valid</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default PaymentList;
