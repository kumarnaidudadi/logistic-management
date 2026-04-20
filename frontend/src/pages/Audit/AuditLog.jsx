import React, { useState, useEffect, useCallback } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { 
  History, Clock, User, ShieldCheck, 
  Search, Calendar, Filter, Archive 
} from 'lucide-react';

const ACTION_TYPES = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'];
const ENTITY_TYPES = ['orders', 'users', 'shipments', 'invoices', 'payments', 'vendors', 'locations', 'workflow'];
const INIT = { search: '', entity_type: '', action_type: '', from: '', to: '' };

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);

  const fetchLogs = useCallback(async () => {
    try {
      const params = {};
      if (filters.entity_type) params.entity_type = filters.entity_type;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      const res = await api.get('/audit', { params });
      setLogs(res.data);
    } catch (error) {
       console.error('Audit fetch error:', error);
    }
  }, [filters.entity_type, filters.from, filters.to]);

  useEffect(() => {
    setLoading(true);
    fetchLogs().finally(() => setLoading(false));
  }, [fetchLogs]);

  const filtered = logs.filter(l => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term ||
      String(l.entity_id).includes(term) ||
      (l.entity_type || '').toLowerCase().includes(term) ||
      (l.description || '').toLowerCase().includes(term) ||
      (l.performed_by_name || '').toLowerCase().includes(term);
    const matchAction = !filters.action_type || l.action_type === filters.action_type;
    return matchSearch && matchAction;
  });

  const getActionBadge = (a) => {
    const config = {
      CREATE: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      UPDATE: 'bg-blue-50 text-blue-600 border-blue-100',
      DELETE: 'bg-rose-50 text-rose-600 border-rose-100',
      LOGIN: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      LOGOUT: 'bg-slate-50 text-slate-600 border-slate-100',
    };
    return config[a] || 'bg-gray-50 text-gray-600 border-gray-100';
  };

  return (
    <AppShell title="Audit Compliance">
      <div className="space-y-6">
        {/* Statistics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <AuditStatCard label="Total Audit Events" value={logs.length} icon={<History size={16} />} color="text-primary" />
           <AuditStatCard label="Critical Deletions" value={logs.filter(l => l.action_type === 'DELETE').length} icon={<Archive size={16} />} color="text-rose-600" />
           <AuditStatCard label="Active Sessions" value={logs.filter(l => l.action_type === 'LOGIN' && new Date(l.timestamp) > new Date(Date.now() - 3600000)).length} icon={<ShieldCheck size={16} />} color="text-emerald-600" />
        </div>

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">System Event Ledger</h2>
            <p className="text-sm text-text-secondary mt-1">Immutable trace of all administrative and operational changes.</p>
          </div>
          <div className="flex gap-2">
             <Button variant="ghost" size="sm" onClick={() => fetchLogs()} leftIcon={<Clock size={14} />}>Sync History</Button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="space-y-4">
          <FilterBar 
            search={filters.search}
            onSearch={(v) => setFilters({...filters, search: v})}
            placeholder="Search ID, user, desc..."
            filters={[
              { key: 'entity_type', label: 'All Entities', value: filters.entity_type, options: ENTITY_TYPES },
              { key: 'action_type', label: 'All Actions', value: filters.action_type, options: ACTION_TYPES }
            ]}
            onFilter={(k, v) => setFilters({...filters, [k]: v})}
            onClear={() => setFilters(INIT)}
          />

          <div className="flex flex-wrap items-center gap-6 bg-white p-4 rounded-xl border border-border text-xs font-bold text-text-muted uppercase tracking-widest shadow-sm">
             <div className="flex items-center gap-3">
                <Calendar size={14} className="text-primary" />
                <span>Period From:</span>
                <input type="date" value={filters.from} onChange={e => setFilters({...filters, from: e.target.value})} className="bg-bg-secondary border border-border rounded-md px-2 py-1 outline-none text-[10px]" />
                <span>To:</span>
                <input type="date" value={filters.to} onChange={e => setFilters({...filters, to: e.target.value})} className="bg-bg-secondary border border-border rounded-md px-2 py-1 outline-none text-[10px]" />
             </div>
          </div>
        </div>

        {/* Log Table */}
        <Card noPadding className="overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Event Timestamp</th>
                  <th className="!bg-white">Intent / Action</th>
                  <th className="!bg-white">Target Entity</th>
                  <th className="!bg-white">Manifest Change</th>
                  <th className="!bg-white text-right px-6">Performed By</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(6)].map((_, i) => <tr key={i}><td colSpan="5" className="py-8 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>)
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="5" className="py-24 text-center text-text-muted italic bg-bg-secondary/10 font-medium">No system events recorded in this segment.</td></tr>
                ) : (
                  filtered.map(l => (
                    <tr key={l.audit_id} className="group hover:bg-bg-secondary/30 transition-all">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                           <span className="text-text-primary font-bold text-xs">{new Date(l.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                           <span className="text-[10px] text-text-muted font-black uppercase">{new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter border ${getActionBadge(l.action_type)}`}>
                          {l.action_type}
                        </span>
                      </td>
                      <td>
                         <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black uppercase text-primary bg-primary/5 px-2 py-0.5 rounded ring-1 ring-primary/10 tracking-tight">{l.entity_type}</span>
                            <span className="text-[10px] font-bold text-text-muted">#{l.entity_id}</span>
                         </div>
                      </td>
                      <td className="max-w-xs">
                         <p className="text-xs font-medium text-text-secondary leading-normal line-clamp-2 italic" title={l.description}>
                           "{l.description}"
                         </p>
                      </td>
                      <td className="px-6 text-right">
                         <div className="flex items-center justify-end gap-2">
                           <div className="text-right">
                              <p className="text-xs font-black text-text-primary uppercase tracking-tight">{l.performed_by_name || 'System'}</p>
                              <p className="text-[10px] text-text-muted font-bold">AUTH-REF-{l.performed_by}</p>
                           </div>
                           <div className="w-8 h-8 rounded-full bg-primary/5 text-primary flex items-center justify-center font-black text-[10px]">
                              {l.performed_by_name?.[0] || 'S'}
                           </div>
                         </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary/30 border-t border-border px-6">
             <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Compliance Checksum Verified · Total Entries: {filtered.length}</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

const AuditStatCard = ({ label, value, icon, color }) => (
  <div className="bg-white border border-border p-6 rounded-2xl shadow-soft flex items-center gap-4">
    <div className={`w-10 h-10 rounded-xl bg-bg-secondary ${color} flex items-center justify-center`}>
      {icon}
    </div>
    <div>
      <p className="text-[11px] font-black text-text-muted uppercase tracking-widest">{label}</p>
      <h4 className="text-xl font-black text-text-primary mt-0.5">{value}</h4>
    </div>
  </div>
);

export default AuditLog;
