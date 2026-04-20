import React, { useState, useEffect, useCallback } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterBar from '../../components/ui/FilterBar';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Check, X, UserCheck, UserX, Users, Shield } from 'lucide-react';

const INIT = { search: '', role: '', status: '' };

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INIT);
  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role_id: '' });

  const set = k => v => setFilters(f => ({ ...f, [k]: v }));

  const fetchAll = useCallback(async () => {
    try {
      const [u, r] = await Promise.all([api.get('/users'), api.get('/users/roles')]);
      setUsers(u.data);
      setRoles(r.data);
    } catch { toast.error('Failed to sync user data'); }
  }, []);

  useEffect(() => { 
    setLoading(true); 
    fetchAll().finally(() => setLoading(false)); 
  }, [fetchAll]);

  const filtered = users.filter(u => {
    const term = filters.search.toLowerCase();
    const matchSearch = !term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term) || (u.phone || '').includes(term);
    const matchRole = !filters.role || u.role_name === filters.role;
    const matchStatus = !filters.status || (filters.status === 'Active' ? u.is_active : !u.is_active);
    return matchSearch && matchRole && matchStatus;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      toast.success('User account created');
      setShowCreate(false);
      setForm({ name: '', email: '', phone: '', password: '', role_id: '' });
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.error || 'Creation failed'); }
  };

  const handleEdit = async (id) => {
    try { 
      await api.put(`/users/${id}`, editData); 
      toast.success('Identity updated'); 
      setEditId(null); 
      fetchAll(); 
    } catch { toast.error('Update failed'); }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      await api.put(`/users/${id}`, { is_active: !isActive });
      toast.success(!isActive ? 'Account activated' : 'Account locked');
      fetchAll();
    } catch { toast.error('State update failed'); }
  };

  return (
    <AppShell title="Access Control">
      <div className="space-y-6">
        {/* Header KPI */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-soft">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-primary/5 text-primary flex items-center justify-center">
                <Users size={24} />
             </div>
             <div>
                <h2 className="text-xl font-extrabold text-text-primary">Directory Management</h2>
                <p className="text-sm text-text-secondary mt-1">
                   Overseeing <span className="font-bold text-primary">{users.length}</span> registered professional profiles.
                </p>
             </div>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)} variant={showCreate ? 'secondary' : 'primary'} leftIcon={showCreate ? <X size={18} /> : <Plus size={18} />}>
            {showCreate ? 'Dismiss Form' : 'Provision New User'}
          </Button>
        </div>

        {/* Provisioning Form */}
        {showCreate && (
          <Card title="New Personnel Provisioning" className="animate-fade-in ring-2 ring-primary/5 bg-primary-light/5">
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input label="Full Identity Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="e.g. Rahul Sharma" />
                <Input label="Corporate Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required placeholder="rahul@lwms.com" />
                <Input label="Direct Line/Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 ..." />
                <Input label="Initial Access Key (Pass)" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required placeholder="Minimum 8 chars" />
                <Select 
                   label="Security Role Profile" 
                   value={form.role_id} 
                   onChange={e => setForm({...form, role_id: e.target.value})} 
                   required
                   options={roles.map(r => ({ value: r.role_id, label: r.role_name }))}
                />
              </div>
              <div className="flex justify-end gap-3 pt-6 border-t border-border">
                <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit">Verify & Create</Button>
              </div>
            </form>
          </Card>
        )}

        <FilterBar 
          search={filters.search}
          onSearch={set('search')}
          placeholder="Search identity..."
          filters={[
            { key: 'role', label: 'All Roles', value: filters.role, options: roles.map(r => r.role_name) },
            { key: 'status', label: 'Any Status', value: filters.status, options: ['Active', 'Inactive'] }
          ]}
          onFilter={(k, v) => set(k)(v)}
          onClear={() => setFilters(INIT)}
        />

        {/* Identity Grid */}
        <Card noPadding className="overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr className="border-b-2 border-border/50">
                  <th className="!bg-white px-6">Identity Profile</th>
                  <th className="!bg-white">Contact Stream</th>
                  <th className="!bg-white">Clearance Role</th>
                  <th className="!bg-white">Access State</th>
                  <th className="!bg-white text-right">Operations</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => <tr key={i}><td colSpan="5" className="py-8 px-6"><div className="h-4 bg-bg-secondary rounded w-full animate-pulse" /></td></tr>)
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="5" className="py-24 text-center text-text-muted italic bg-bg-secondary/10">No matching personnel records in current segment.</td></tr>
                ) : filtered.map(u => (
                  <tr key={u.user_id} className="hover:bg-bg-secondary/30 transition-all">
                    <td className="px-6 py-5">
                      {editId === u.user_id ? (
                        <input value={editData.name || ''} onChange={e => setEditData({...editData, name: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none ring-2 ring-primary/10" />
                      ) : (
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase">{u.name[0]}</div>
                           <span className="font-bold text-text-primary text-sm">{u.name}</span>
                        </div>
                      )}
                    </td>
                    <td className="text-sm">
                      {editId === u.user_id ? (
                        <div className="space-y-2">
                           <input value={editData.email || ''} onChange={e => setEditData({...editData, email: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-xs w-full outline-none" />
                           <input value={editData.phone || ''} onChange={e => setEditData({...editData, phone: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-xs w-full outline-none" />
                        </div>
                      ) : (
                        <div className="flex flex-col">
                           <span className="text-text-secondary font-medium">{u.email}</span>
                           <span className="text-[10px] text-text-muted font-bold">{u.phone || 'NO LINE'}</span>
                        </div>
                      )}
                    </td>
                    <td>
                      {editId === u.user_id ? (
                        <select value={editData.role_id || ''} onChange={e => setEditData({...editData, role_id: e.target.value})} className="px-2 py-1.5 bg-white border border-primary/50 rounded text-sm w-full outline-none">
                           {roles.map(r => <option key={r.role_id} value={r.role_id}>{r.role_name}</option>)}
                        </select>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/5 border border-primary/10 text-primary rounded-full w-fit">
                           <Shield size={10} />
                           <span className="text-[10px] font-black uppercase tracking-wider">{u.role_name}</span>
                        </div>
                      )}
                    </td>
                    <td><StatusBadge status={u.is_active ? 'Active' : 'Inactive'} /></td>
                    <td className="px-6 text-right">
                      <div className="flex justify-end gap-2">
                        {editId === u.user_id ? (
                          <>
                            <Button size="sm" variant="primary" onClick={() => handleEdit(u.user_id)} className="rounded-full shadow-lg"><Check size={14} /></Button>
                            <Button size="sm" variant="secondary" onClick={() => setEditId(null)} className="rounded-full"><X size={14} /></Button>
                          </>
                        ) : (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => { setEditId(u.user_id); setEditData({ name: u.name, email: u.email, phone: u.phone, role_id: u.role_id }); }} className="rounded-full hover:bg-primary-light">
                              <Pencil size={14} className="text-text-secondary" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleToggleActive(u.user_id, u.is_active)} className={`rounded-full ${u.is_active ? 'hover:bg-red-50 text-red-600' : 'hover:bg-emerald-50 text-emerald-600'}`}>
                              {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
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
             <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">End of Directory State Ledger</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default UserManagement;
