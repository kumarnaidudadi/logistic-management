import React, { useState, useEffect, useCallback } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Check, X, MapPin, Navigation, Globe, Building2 } from 'lucide-react';

const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const INIT = { search: '', region: '' };

const LocationList = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);
  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [form, setForm] = useState({ location_name: '', region: '', address: '' });

  const fetchLocations = useCallback(async () => {
    try {
      const r = await api.get('/locations');
      setLocations(r.data);
    } catch {
      toast.error('Failed to sync location data');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchLocations().finally(() => setLoading(false));
  }, [fetchLocations]);

  const filtered = locations.filter(l => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term ||
      l.location_name.toLowerCase().includes(term) ||
      (l.region || '').toLowerCase().includes(term) ||
      (l.address || '').toLowerCase().includes(term);
    const matchRegion = !filters.region || l.region === filters.region;
    return matchSearch && matchRegion;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/locations', form);
      toast.success('Site registered successfully');
      setShowCreate(false);
      setForm({ location_name: '', region: '', address: '' });
      fetchLocations();
    } catch (err) { toast.error(err.response?.data?.error || 'Registration failed'); }
  };

  const handleEdit = async (id) => {
    try { 
      await api.put(`/locations/${id}`, editData); 
      toast.success('Site configuration updated'); 
      setEditId(null); 
      fetchLocations(); 
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Decommission location "${name}"? This will remove it from future manifests.`)) return;
    try { 
      await api.delete(`/locations/${id}`); 
      toast.success('Location decommissioned'); 
      fetchLocations(); 
    } catch { toast.error('Decommissioning failed'); }
  };

  const RegionBadge = ({ region }) => {
    const colors = { 
      North: 'bg-blue-50 text-blue-600 border-blue-100', 
      South: 'bg-emerald-50 text-emerald-600 border-emerald-100', 
      East: 'bg-purple-50 text-purple-600 border-purple-100', 
      West: 'bg-orange-50 text-orange-600 border-orange-100', 
      Central: 'bg-indigo-50 text-indigo-600 border-indigo-100' 
    };
    const c = colors[region] || 'bg-gray-50 text-gray-600 border-gray-100';
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${c}`}>
        {region}
      </span>
    );
  };

  return (
    <AppShell title="Site Management">
      <div className="space-y-6">
        {/* Header KPI */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-soft">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-primary/5 text-primary flex items-center justify-center">
                <Navigation size={24} />
             </div>
             <div>
                <h2 className="text-xl font-extrabold text-text-primary">Logistic Hubs</h2>
                <p className="text-sm text-text-secondary mt-1">
                   Monitoring <span className="font-bold text-primary">{locations.length}</span> active warehouses and nodes.
                </p>
             </div>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)} variant={showCreate ? 'secondary' : 'primary'} leftIcon={showCreate ? <X size={18} /> : <Plus size={18} />}>
            {showCreate ? 'Dismiss Form' : 'Add New Hub'}
          </Button>
        </div>

        {/* Create Hub Form */}
        {showCreate && (
          <Card title="New Node Registration" className="animate-fade-in ring-2 ring-primary/5 bg-primary-light/5">
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input label="Hub Designation" value={form.location_name} onChange={e => setForm({...form, location_name: e.target.value})} required placeholder="e.g. Bangalore Distribution Center" />
                <Select 
                   label="Territorial Region" 
                   value={form.region} 
                   onChange={e => setForm({...form, region: e.target.value})} 
                   required
                   options={REGIONS.map(r => ({ value: r, label: r }))}
                />
                <Input label="Physical Address / GPS" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Full site address" />
              </div>
              <div className="flex justify-end gap-3 pt-6 border-t border-border">
                <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit">Verify & Register</Button>
              </div>
            </form>
          </Card>
        )}

        {/* Filters */}
        <FilterBar 
          search={filters.search}
          onSearch={(v) => setFilters({...filters, search: v})}
          placeholder="Search by facility name or address..."
          filters={[
            { key: 'region', label: 'All Regions', value: filters.region, options: REGIONS }
          ]}
          onFilter={(k, v) => setFilters({...filters, [k]: v})}
          onClear={() => setFilters(INIT)}
        />

        {/* Hubs Grid Table */}
        <Card noPadding className="overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Facility Name</th>
                  <th className="!bg-white">Network Region</th>
                  <th className="!bg-white">Operational Address</th>
                  <th className="!bg-white text-right px-6">Governance</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => <tr key={i}><td colSpan="4" className="py-8 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>)
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="4" className="py-24 text-center text-text-muted italic bg-bg-secondary/10">No network nodes found in this segment.</td></tr>
                ) : filtered.map(l => (
                  <tr key={l.location_id} className="hover:bg-bg-secondary/30 transition-all">
                    <td className="px-6 py-5">
                      {editId === l.location_id ? (
                        <input value={editData.location_name || ''} onChange={e => setEditData({...editData, location_name: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none" />
                      ) : (
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-lg bg-bg-secondary border border-border flex items-center justify-center text-primary shadow-sm">
                              <Building2 size={14} />
                           </div>
                           <span className="font-bold text-text-primary text-sm">{l.location_name}</span>
                        </div>
                      )}
                    </td>
                    <td>
                      {editId === l.location_id ? (
                        <select value={editData.region || ''} onChange={e => setEditData({...editData, region: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none">
                           <option value="">— Select Region —</option>
                           {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      ) : (
                        l.region ? <RegionBadge region={l.region} /> : <span className="text-[10px] font-bold text-text-muted italic">UNASSIGNED</span>
                      )}
                    </td>
                    <td>
                      {editId === l.location_id ? (
                        <input value={editData.address || ''} onChange={e => setEditData({...editData, address: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none" />
                      ) : (
                        <div className="flex items-center gap-1.5 text-text-secondary text-xs font-medium">
                           <MapPin size={12} className="text-text-muted shrink-0" /> {l.address || 'Central Network Hub'}
                        </div>
                      )}
                    </td>
                    <td className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        {editId === l.location_id ? (
                          <>
                            <Button size="sm" variant="primary" onClick={() => handleEdit(l.location_id)} className="rounded-full shadow-lg"><Check size={14} /></Button>
                            <Button size="sm" variant="secondary" onClick={() => setEditId(null)} className="rounded-full"><X size={14} /></Button>
                          </>
                        ) : (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => { setEditId(l.location_id); setEditData({ ...l }); }} className="rounded-full hover:bg-primary-light">
                              <Pencil size={14} className="text-text-secondary" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(l.location_id, l.location_name)} className="rounded-full hover:bg-rose-50 text-rose-400">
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
             <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Asset Grid Footer · Location Directory Verified</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default LocationList;
