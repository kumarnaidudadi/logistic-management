import React from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import { Shield, Check, Minus, Lock } from 'lucide-react';

const PERMISSIONS = [
  'order:create', 'order:read', 'order:update', 'order:cancel',
  'workflow:update', 'workflow:read', 'shipment:manage',
  'finance:read', 'finance:manage', 'report:export',
  'dashboard:view', 'audit:read', 'user:manage', 'role:manage',
  'vendor:manage', 'location:manage',
];

const ROLE_PERMS = {
  Admin: PERMISSIONS,
  Operations: ['order:create', 'order:read', 'order:update', 'order:cancel', 'workflow:update', 'workflow:read', 'dashboard:view', 'vendor:manage', 'location:manage'],
  Warehouse: ['order:read', 'workflow:update', 'workflow:read', 'shipment:manage', 'dashboard:view'],
  Transport: ['order:read', 'shipment:manage', 'workflow:update', 'workflow:read', 'dashboard:view'],
  Finance: ['order:read', 'finance:read', 'finance:manage', 'report:export', 'audit:read', 'dashboard:view'],
  Sales: ['order:read', 'dashboard:view'],
  Management: ['order:read', 'workflow:read', 'finance:read', 'report:export', 'audit:read', 'dashboard:view'],
};

const RoleManagement = () => {
  const roles = Object.keys(ROLE_PERMS);

  return (
    <AppShell title="Security Matrix">
      <div className="space-y-6">
        {/* Page Title Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">Role Permissions Profile</h2>
            <p className="text-sm text-text-secondary mt-1">
               Overview of organizational access levels. <span className="font-bold text-primary underline">Read-only state</span>.
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-100 rounded-lg">
             <Lock size={14} className="text-amber-600" />
             <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest leading-none">Immutable Schema</span>
          </div>
        </div>

        {/* Matrix Visualization */}
        <Card noPadding className="overflow-hidden mb-12 shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border bg-bg-secondary">
                  <th className="text-left text-[10px] font-black text-text-muted uppercase tracking-[0.2em] px-6 py-4 sticky left-0 bg-bg-secondary z-10">
                    Capability / Domain
                  </th>
                  {roles.map(r => (
                    <th key={r} className="text-center px-4 py-4 min-w-[120px]">
                      <div className="flex flex-col items-center gap-1">
                        <Shield size={14} className="text-primary opacity-50" />
                        <span className="text-[10px] font-black text-text-primary uppercase tracking-tight">{r}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSIONS.map((perm, idx) => (
                  <tr key={perm} className={`border-b border-border/50 group transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-bg-secondary/20'}`}>
                    <td className="px-6 py-3.5 text-xs font-bold text-text-secondary sticky left-0 bg-inherit z-10 group-hover:bg-primary-light group-hover:text-primary transition-colors">
                      <span className="opacity-40 mr-2 font-mono">{(idx + 1).toString().padStart(2, '0')}.</span>
                      {perm}
                    </td>
                    {roles.map(role => {
                      const hasAccess = ROLE_PERMS[role].includes(perm);
                      return (
                        <td key={role} className="px-4 py-3.5 text-center">
                          {hasAccess ? (
                            <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 shadow-sm animate-fade-in">
                               <Check size={14} strokeWidth={3} />
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-center w-6 h-6 text-text-muted opacity-20">
                               <Minus size={14} />
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-bg-secondary text-right px-6 border-t border-border">
             <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest leading-none">Schema Version 1.0.4 · Database Enforced</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

export default RoleManagement;
