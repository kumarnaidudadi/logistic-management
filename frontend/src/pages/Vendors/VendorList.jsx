import React, { useState, useEffect, useCallback } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Check, X, Truck, Mail, Phone, MapPin } from 'lucide-react';

const INIT = { search: '' };

const VendorList = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);
  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [form, setForm] = useState({ vendor_name: '', contact_email: '', contact_phone: '', address: '' });

  const fetchVendors = useCallback(async () => {
    try {
      const r = await api.get('/vendors');
      setVendors(r.data);
    } catch {
      toast.error('Failed to load vendors');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchVendors().finally(() => setLoading(false));
  }, [fetchVendors]);

  const filtered = vendors.filter(v => {
    const term = filters.search.toLowerCase();
    return !term ||
      v.vendor_name.toLowerCase().includes(term) ||
      (v.contact_email || '').toLowerCase().includes(term) ||
      (v.contact_phone || '').includes(term) ||
      (v.address || '').toLowerCase().includes(term);
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/vendors', form);
      toast.success('Vendor onboarded successfully');
      setShowCreate(false);
      setForm({ vendor_name: '', contact_email: '', contact_phone: '', address: '' });
      fetchVendors();
    } catch (err) { toast.error(err.response?.data?.error || 'Onboarding failed'); }
  };

  const handleEdit = async (id) => {
    try { 
      await api.put(`/vendors/${id}`, editData); 
      toast.success('Vendor profile updated'); 
      setEditId(null); 
      fetchVendors(); 
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Permanently remove vendor "${name}" from the carrier registry?`)) return;
    try { 
      await api.delete(`/vendors/${id}`); 
      toast.success('Vendor removed'); 
      fetchVendors(); 
    } catch { toast.error('Deletion failed'); }
  };

  return (
    <AppShell title="Carrier Registry">
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-soft">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-primary/5 text-primary flex items-center justify-center">
                <Truck size={24} />
             </div>
             <div>
                <h2 className="text-xl font-extrabold text-text-primary">Trusted Carriers</h2>
                <p className="text-sm text-text-secondary mt-1">
                   Managing <span className="font-bold text-primary">{vendors.length}</span> logistics partners.
                </p>
             </div>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)} variant={showCreate ? 'secondary' : 'primary'} leftIcon={showCreate ? <X size={18} /> : <Plus size={18} />}>
            {showCreate ? 'Close Form' : 'Register New Vendor'}
          </Button>
        </div>

        {/* Create Vendor Form */}
        {showCreate && (
          <Card title="Vendor Onboarding" className="animate-fade-in ring-2 ring-primary/5 bg-primary-light/5">
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Vendor Legal Name" value={form.vendor_name} onChange={e => setForm({...form, vendor_name: e.target.value})} required placeholder="e.g. Speed Logistics Inc." />
                <Input label="Operational Email" type="email" value={form.contact_email} onChange={e => setForm({...form, contact_email: e.target.value})} placeholder="ops@vendor.com" />
                <Input label="Contact Phone" value={form.contact_phone} onChange={e => setForm({...form, contact_phone: e.target.value})} placeholder="+91 ..." />
                <Input label="Headquarters / Dispatch Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="City, State" />
              </div>
              <div className="flex justify-end gap-3 pt-6 border-t border-border">
                <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit">Complete Onboarding</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Global Filter Bar */}
        <FilterBar 
          search={filters.search}
          onSearch={(v) => setFilters({...filters, search: v})}
          placeholder="Search by name, contact, or location..."
          onClear={() => setFilters(INIT)}
        />

        {/* Vendor Grid Table */}
        <Card noPadding className="overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Vendor Identity</th>
                  <th className="!bg-white">Communication</th>
                  <th className="!bg-white">Base Operations</th>
                  <th className="!bg-white text-right px-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => <tr key={i}><td colSpan="4" className="py-8 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>)
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="4" className="py-24 text-center text-text-muted italic bg-bg-secondary/10">No partners match the current search.</td></tr>
                ) : filtered.map(v => (
                  <tr key={v.vendor_id} className="hover:bg-bg-secondary/30 transition-all">
                    <td className="px-6 py-5">
                      {editId === v.vendor_id ? (
                        <input value={editData.vendor_name || ''} onChange={e => setEditData({...editData, vendor_name: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none" />
                      ) : (
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                              {v.vendor_name[0]}
                           </div>
                           <span className="font-bold text-text-primary text-sm">{v.vendor_name}</span>
                        </div>
                      )}
                    </td>
                    <td>
                      {editId === v.vendor_id ? (
                        <div className="space-y-2">
                           <input value={editData.contact_email || ''} onChange={e => setEditData({...editData, contact_email: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-xs w-full outline-none" />
                           <input value={editData.contact_phone || ''} onChange={e => setEditData({...editData, contact_phone: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-xs w-full outline-none" />
                        </div>
                      ) : (
                        <div className="space-y-1">
                           <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                              <Mail size={12} className="text-text-muted" /> {v.contact_email || '—'}
                           </div>
                           <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                              <Phone size={12} className="text-text-muted" /> {v.contact_phone || '—'}
                           </div>
                        </div>
                      )}
                    </td>
                    <td>
                      {editId === v.vendor_id ? (
                        <input value={editData.address || ''} onChange={e => setEditData({...editData, address: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none" />
                      ) : (
                        <div className="flex items-center gap-1.5 text-text-secondary text-xs font-medium">
                           <MapPin size={12} className="text-primary/70 shrink-0" /> {v.address || 'Field Agency'}
                        </div>
                      )}
                    </td>
                    <td className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        {editId === v.vendor_id ? (
                          <>
                            <Button size="sm" variant="primary" onClick={() => handleEdit(v.vendor_id)} className="rounded-full"><Check size={14} /></Button>
                            <Button size="sm" variant="secondary" onClick={() => setEditId(null)} className="rounded-full"><X size={14} /></Button>
                          </>
                        ) : (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => { setEditId(v.vendor_id); setEditData({ ...v }); }} className="rounded-full hover:bg-primary-light">
                              <Pencil size={14} className="text-text-secondary" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(v.vendor_id, v.vendor_name)} className="rounded-full hover:bg-rose-50 text-rose-400">
                              <Trash2 size={14} />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary/30 border-t border-border px-6">
             <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Partner Integrity Footer · Registry Verified</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default VendorList;
