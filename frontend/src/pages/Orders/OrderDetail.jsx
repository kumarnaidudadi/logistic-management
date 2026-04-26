import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import RoleGuard from '../../components/RoleGuard';
import Button from '../../components/ui/Button';
import { Select, Textarea } from '../../components/ui/Input';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  ArrowLeft, GitBranch, XCircle, Clock, User, Box, Info,
  Building, Globe, CheckCircle2, ArrowRight, Package,
  ClipboardList, Warehouse, Truck, ReceiptText, X,
  PartyPopper, Sparkles, CalendarDays, Hash, ChevronRight
} from 'lucide-react';

/* ─── Stage visual config ─── */
const STAGE_META = {
  'Order Intake':           { icon: Package,       gradient: 'linear-gradient(135deg,#7C3AED,#9333EA)', light: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE', dot: '#7C3AED', step: 1 },
  'Operations Review':      { icon: ClipboardList, gradient: 'linear-gradient(135deg,#2563EB,#0EA5E9)', light: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE', dot: '#2563EB', step: 2 },
  'Warehouse Planning':     { icon: Warehouse,     gradient: 'linear-gradient(135deg,#D97706,#F59E0B)', light: '#FFFBEB', text: '#B45309', border: '#FDE68A', dot: '#D97706', step: 3 },
  'Transport Coordination': { icon: Truck,         gradient: 'linear-gradient(135deg,#0D9488,#10B981)', light: '#F0FDFA', text: '#0F766E', border: '#99F6E4', dot: '#0D9488', step: 4 },
  'Finance Billing':        { icon: ReceiptText,   gradient: 'linear-gradient(135deg,#E11D48,#F43F5E)', light: '#FFF1F2', text: '#BE123C', border: '#FECDD3', dot: '#E11D48', step: 5 },
};
const STAGE_ORDER = ['Order Intake', 'Operations Review', 'Warehouse Planning', 'Transport Coordination', 'Finance Billing'];

const statusToStep = (status) => {
  const map = {
    Created: 1, 
    Processing: 2, 
    Assigned: 3,
    Dispatched: 4, InTransit: 4, 
    Delivered: 5,
    Completed: 6,
  };
  return map[status] || 0;
};

/* ─── Advance Workflow Modal ─── */
const AdvanceModal = ({ stages, currentStep, onSubmit, onClose, loading }) => {
  const [form, setForm] = useState({ stage_id: '', notes: '' });

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.stage_id) { toast.error('Please select a stage'); return; }
    onSubmit({ stage_id: parseInt(form.stage_id), notes: form.notes });
  };

  return createPortal(
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        style={{ background: '#fff', borderRadius: '1.25rem', boxShadow: '0 25px 60px rgba(0,0,0,0.25)', width: '100%', maxWidth: 520, overflow: 'hidden', animation: 'modalIn .22s cubic-bezier(.34,1.56,.64,1) both' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#1E293B,#334155)', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GitBranch size={18} color="#fff" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Pipeline Transition</p>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#fff' }}>Advance Workflow</p>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.12)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Stage selector as visual cards */}
            <div>
              <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#374151' }}>Select Target Stage</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {stages.map(s => {
                  const meta = STAGE_META[s.stage_name] || {};
                  const StageIcon = meta.icon || Package;
                  const isSelected = String(form.stage_id) === String(s.stage_id);
                  const isAllowed = meta.step === currentStep + 1;

                  return (
                    <button
                      key={s.stage_id}
                      type="button"
                      disabled={!isAllowed}
                      onClick={() => setForm(f => ({ ...f, stage_id: s.stage_id }))}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: `2px solid ${isSelected ? (meta.dot || '#2563EB') : '#E5E7EB'}`,
                        background: isSelected ? (meta.light || '#EFF6FF') : '#FAFAFA',
                        cursor: isAllowed ? 'pointer' : 'not-allowed',
                        opacity: isAllowed ? 1 : 0.4,
                        textAlign: 'left',
                        transition: 'all 0.15s',
                      }}
                    >
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: meta.gradient || '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: isAllowed ? `0 2px 6px ${meta.dot || '#000'}44` : 'none' }}>
                        <StageIcon size={15} color="#fff" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: isSelected ? meta.text : '#374151' }}>{s.stage_name}</p>
                        {s.description && <p style={{ margin: 0, fontSize: 11, color: '#9CA3AF' }}>{s.description}</p>}
                      </div>
                      {isSelected && <CheckCircle2 size={16} color={meta.dot || '#2563EB'} />}
                      {!isAllowed && meta.step <= currentStep && <span style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF' }}>Completed</span>}
                      {!isAllowed && meta.step > currentStep + 1 && <span style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF' }}>Locked</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Transition Notes <span style={{ color: '#9CA3AF', fontWeight: 400 }}>(optional)</span></label>
              <textarea
                placeholder="Describe the reason for this stage transition…"
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                rows={3}
                style={{ width: '100%', padding: '10px 12px', fontSize: 13, border: '1.5px solid #E5E7EB', borderRadius: 10, outline: 'none', resize: 'vertical', fontFamily: 'inherit', color: '#374151', background: '#FAFAFA', boxSizing: 'border-box' }}
                onFocus={e => { e.target.style.borderColor = '#2563EB'; }}
                onBlur={e => { e.target.style.borderColor = '#E5E7EB'; }}
              />
            </div>
          </div>

          {/* Footer */}
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'flex-end', gap: 10, background: '#FAFAFA' }}>
            <button type="button" onClick={onClose} style={{ padding: '8px 18px', borderRadius: 9, border: '1.5px solid #E5E7EB', background: '#fff', fontSize: 13, fontWeight: 600, color: '#6B7280', cursor: 'pointer' }}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.stage_id || loading}
              style={{
                padding: '8px 20px', borderRadius: 9, border: 'none',
                background: form.stage_id ? 'linear-gradient(135deg,#1E293B,#334155)' : '#E5E7EB',
                color: form.stage_id ? '#fff' : '#9CA3AF',
                fontSize: 13, fontWeight: 700, cursor: form.stage_id ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              <GitBranch size={14} />
              Execute Transition
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.92) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>,
    document.body
  );
};

/* ─── Order Detail ─── */
const OrderDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdvance, setShowAdvance] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);

  const fetchOrder = async () => {
    try {
      const [orderRes, stageRes] = await Promise.all([
        api.get(`/orders/${id}`),
        api.get('/workflow/stages'),
      ]);
      setOrder(orderRes.data);
      setStages(stageRes.data);
    } catch {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const fetchAudit = async () => {
    try {
      const res = await api.get(`/audit/orders/${id}`);
      setAuditLogs(res.data);
    } catch { /* silently ignore access denied */ }
  };

  useEffect(() => {
    fetchOrder();
    if (['Admin', 'Finance', 'Management'].includes(user?.role)) fetchAudit();
  }, [id]);

  const handleAdvanceWorkflow = async ({ stage_id, notes }) => {
    setAdvancing(true);
    try {
      await api.post('/workflow/update', {
        order_id: parseInt(id),
        stage_id,
        notes,
      });
      toast.success('Workflow advanced successfully!');
      setShowAdvance(false);
      await fetchOrder();
      if (['Admin', 'Finance', 'Management'].includes(user?.role)) fetchAudit();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setAdvancing(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order? This is irreversible.')) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Cancellation failed');
    }
  };

  const handleComplete = async () => {
    if (!window.confirm('Are you sure you want to mark this order as completed? This action is final.')) return;
    try {
      await api.put(`/orders/${id}/complete`);
      toast.success('Order marked as Completed!');
      fetchOrder();
    } catch { toast.error('Failed to complete order'); }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-bg-secondary">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-bold text-text-secondary">Loading order…</p>
      </div>
    </div>
  );

  const currentStep = statusToStep(order?.current_status);
  const isDelivered = order?.current_status === 'Delivered';
  const isCancelled = order?.current_status === 'Cancelled';

  return (
    <AppShell title={`Order #${id}`}>
      <div className="space-y-6 max-w-5xl">

        {/* ── Top navigation bar ── */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary transition-colors">
            <ArrowLeft size={16} /> Back to Orders
          </Link>
          <div className="flex gap-2 flex-wrap">
            <RoleGuard allowedRoles={['Admin', 'Operations']}>
              {!isCancelled && !isDelivered && order.current_status !== 'Completed' && (
                <Button variant="secondary" size="sm" onClick={handleCancel} leftIcon={<XCircle size={14} />}>
                  Cancel Order
                </Button>
              )}
            </RoleGuard>
            {order.current_status === 'Delivered' && (
              <RoleGuard allowedRoles={['Admin', 'Finance']}>
                <Button variant="primary" size="sm" onClick={handleComplete} leftIcon={<CheckCircle2 size={14} />} className="!bg-emerald-600 hover:!bg-emerald-700 !border-emerald-600 shadow-emerald-500/30">
                  Mark as Completed
                </Button>
              </RoleGuard>
            )}
            {(() => {
              const getAllowedRoles = () => {
                if (currentStep === 1 || currentStep === 2) return ['Admin', 'Operations'];
                if (currentStep === 3) return ['Admin', 'Warehouse'];
                if (currentStep === 4) return ['Admin', 'Transport'];
                return ['Admin'];
              };
              const allowedRoles = getAllowedRoles();
              
              return (
                <RoleGuard allowedRoles={allowedRoles}>
                  {!isCancelled && !isDelivered && order.current_status !== 'Completed' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setShowAdvance(true)}
                      leftIcon={<GitBranch size={14} />}
                    >
                      Advance Workflow
                    </Button>
                  )}
                </RoleGuard>
              );
            })()}
          </div>
        </div>

        {/* ── Delivered Banner ── */}
        {isDelivered && (
          <div style={{
            background: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)',
            border: '1.5px solid #6EE7B7',
            borderRadius: 16,
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#10B981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(16,185,129,0.4)' }}>
              <PartyPopper size={22} color="#fff" />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 900, color: '#065F46' }}>Order Successfully Delivered!</p>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#047857' }}>
                This order has completed all pipeline stages. You can view the full journey in the Timeline below, and finance records in the{' '}
                <Link to="/finance/invoices" style={{ color: '#059669', fontWeight: 700, textDecoration: 'underline' }}>Finance → Invoices</Link> section.
              </p>
            </div>
          </div>
        )}

        {/* ── Cancelled Banner ── */}
        {isCancelled && (
          <div style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: 16, padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: 12 }}>
            <XCircle size={22} color="#DC2626" />
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: '#991B1B' }}>Order Cancelled</p>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#B91C1C' }}>This order was cancelled and cannot be advanced further.</p>
            </div>
          </div>
        )}

        {/* ── Workflow Progress Stepper ── */}
        {!isCancelled && (
          <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #E5E7EB', boxShadow: '0 1px 6px rgba(0,0,0,0.05)', padding: '1.25rem 1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Pipeline Progress</p>
              <StatusBadge status={order?.current_status} />
            </div>

            {/* Horizontal stepper */}
            <div style={{ display: 'flex', alignItems: 'flex-start', overflowX: 'auto', paddingBottom: 4 }}>
              {STAGE_ORDER.map((stageName, idx) => {
                const meta = STAGE_META[stageName];
                const StageIcon = meta.icon;
                const isCompleted = currentStep > meta.step;
                const isCurrent = currentStep === meta.step;
                const isPending = currentStep < meta.step;
                const isLast = idx === STAGE_ORDER.length - 1;
                // Find history entry for this stage
                const histEntry = order?.workflow_history?.find(h => h.stage_name === stageName);

                return (
                  <React.Fragment key={stageName}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: 90 }}>
                      {/* Node */}
                      <div style={{
                        width: 46, height: 46, borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        background: isCompleted || isCurrent ? meta.gradient : '#F1F5F9',
                        border: isCurrent ? `3px solid ${meta.dot}` : '2px solid transparent',
                        boxShadow: isCurrent ? `0 0 0 5px ${meta.dot}22, 0 4px 14px ${meta.dot}44` : isCompleted ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
                        transition: 'all 0.3s',
                        position: 'relative',
                      }}>
                        {isCompleted
                          ? <CheckCircle2 size={20} color="#fff" />
                          : <StageIcon size={17} color={isPending ? '#CBD5E1' : '#fff'} />
                        }
                      </div>

                      {/* Label */}
                      <div style={{ textAlign: 'center', marginTop: 8, padding: '0 4px' }}>
                        <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: isPending ? '#CBD5E1' : '#334155', lineHeight: 1.3 }}>
                          {stageName.split(' ').map((w, i) => <span key={i} style={{ display: 'block' }}>{w}</span>)}
                        </p>
                        {isCurrent && (
                          <span style={{ display: 'inline-block', marginTop: 5, fontSize: 8, fontWeight: 900, padding: '2px 7px', borderRadius: 999, background: meta.light, color: meta.text, textTransform: 'uppercase', letterSpacing: '0.08em', border: `1px solid ${meta.border}` }}>
                            Current
                          </span>
                        )}
                        {isCompleted && histEntry && (
                          <span style={{ display: 'block', marginTop: 4, fontSize: 9, color: '#10B981', fontWeight: 700 }}>✓ Done</span>
                        )}
                      </div>
                    </div>

                    {/* Connector */}
                    {!isLast && (
                      <div style={{ display: 'flex', alignItems: 'center', paddingTop: 15, flexShrink: 0, gap: 2 }}>
                        <div style={{ width: 22, height: 2, borderRadius: 2, background: isCompleted ? meta.dot : '#E2E8F0', transition: 'background 0.3s' }} />
                        <ArrowRight size={11} color={isCompleted ? meta.dot : '#CBD5E1'} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Overall progress bar */}
            <div style={{ height: 5, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden', marginTop: '1rem' }}>
              <div style={{
                height: '100%',
                width: `${((currentStep - 1) / (STAGE_ORDER.length - 1)) * 100}%`,
                background: STAGE_META[STAGE_ORDER[currentStep - 1]]?.gradient || '#94A3B8',
                borderRadius: 99,
                transition: 'width 0.6s',
              }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>Step {currentStep} of {STAGE_ORDER.length}</span>
              <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>{Math.round(((currentStep - 1) / (STAGE_ORDER.length - 1)) * 100)}% complete</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left column ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Order Info Card */}
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Box size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <h2 className="text-2xl font-black text-text-primary tracking-tight uppercase">
                        {order?.order_type || 'Package'} Shipment
                      </h2>
                      <p className="text-text-muted text-xs font-bold tracking-widest mt-0.5 flex items-center gap-1">
                        <Hash size={10} className="opacity-60" />
                        ORD-{id}
                      </p>
                    </div>
                    <StatusBadge status={order?.current_status} className="text-sm" />
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <h3 className="text-xs font-black text-text-primary uppercase tracking-[0.2em] mb-5">Core Specifications</h3>
                <div className="grid grid-cols-2 gap-y-5 gap-x-10">
                  <DetailItem icon={<Building size={14} />} label="Responsible Dept" value={order?.responsible_department} />
                  <DetailItem icon={<Globe size={14} />} label="Target Location" value={order?.location_name} />
                  <DetailItem icon={<User size={14} />} label="Assigned Vendor" value={order?.vendor_name} />
                  <DetailItem icon={<CalendarDays size={14} />} label="Registration" value={new Date(order?.created_date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} />
                </div>
              </div>

              <div className="mt-6 p-4 bg-bg-secondary rounded-xl border border-border/50">
                <div className="flex gap-3">
                  <Info size={18} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-text-primary uppercase block mb-1">Logistics Notes</span>
                    <p className="text-sm text-text-secondary leading-relaxed font-medium">
                      {order?.order_details || 'No additional instructions provided.'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Journey Timeline */}
            <Card title="Journey Timeline">
              {(!order?.workflow_history || order.workflow_history.length === 0) ? (
                <div className="text-center py-10">
                  <Clock size={24} className="mx-auto text-text-muted mb-2 opacity-40" />
                  <p className="text-xs text-text-muted font-bold uppercase tracking-widest">No history yet</p>
                </div>
              ) : (
                <div className="relative pl-10 space-y-8">
                  <div className="absolute top-0 left-[15px] bottom-4 w-px bg-border" />
                  {order.workflow_history.map((h, i) => {
                    const meta = STAGE_META[h.stage_name] || {};
                    const isFirst = i === 0;
                    const isLast = i === order.workflow_history.length - 1;
                    return (
                      <div key={h.history_id} className="relative">
                        <div
                          className={`absolute -left-[10px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm`}
                          style={{ background: isLast ? (meta.dot || '#2563EB') : '#D1D5DB', boxShadow: isLast ? `0 0 0 3px ${meta.dot || '#2563EB'}22` : undefined }}
                        />
                        <div>
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              {meta.icon && React.createElement(meta.icon, { size: 13, color: meta.dot || '#6B7280' })}
                              <h4 className="text-sm font-bold text-text-primary">{h.stage_name}</h4>
                            </div>
                            <span className="text-[10px] font-black text-text-muted">
                              {new Date(h.change_timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                          </div>
                          <p className="text-[10px] font-bold mt-0.5" style={{ color: meta.dot || '#6B7280' }}>
                            Handled by: {h.changed_by_name || 'System'}
                          </p>
                          {h.notes && (
                            <p className="mt-2 text-xs font-medium text-text-secondary bg-bg-secondary p-3 rounded-lg italic border border-border/40">
                              "{h.notes}"
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Completion stamp */}
                  {isDelivered && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: '#D1FAE5', border: '1.5px solid #6EE7B7' }}>
                      <Sparkles size={16} color="#059669" />
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#065F46' }}>
                        Order fully delivered — all pipeline stages complete!
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* ── Right sidebar ── */}
          <div className="space-y-6">

            {/* Where to see completed orders guide */}
            {isDelivered && (
              <div style={{ background: 'linear-gradient(135deg,#F0FDF4,#ECFDF5)', border: '1.5px solid #A7F3D0', borderRadius: 14, padding: '1rem' }}>
                <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 800, color: '#065F46', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  <Sparkles size={11} style={{ display: 'inline', marginRight: 4 }} />
                  What's next?
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { label: 'Finance → Invoices', sub: 'View & manage billing', href: '/finance/invoices', icon: ReceiptText, color: '#E11D48' },
                    { label: 'Finance → Payments', sub: 'Track payment status', href: '/finance/payments', icon: CheckCircle2, color: '#10B981' },
                    { label: 'Reports', sub: 'Analytics & summaries', href: '/reports', icon: ChevronRight, color: '#2563EB' },
                    { label: 'Shipments', sub: 'Carrier & tracking info', href: '/shipments', icon: Truck, color: '#0D9488' },
                  ].map(item => {
                    const ItemIcon = item.icon;
                    return (
                      <Link key={item.href} to={item.href} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 9, background: '#fff', border: '1px solid #D1FAE5', textDecoration: 'none', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = item.color; e.currentTarget.style.boxShadow = `0 2px 8px ${item.color}22`; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#D1FAE5'; e.currentTarget.style.boxShadow = 'none'; }}
                      >
                        <div style={{ width: 28, height: 28, borderRadius: 8, background: `${item.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <ItemIcon size={13} color={item.color} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#1E293B' }}>{item.label}</p>
                          <p style={{ margin: 0, fontSize: 10, color: '#94A3B8' }}>{item.sub}</p>
                        </div>
                        <ChevronRight size={13} color="#CBD5E1" style={{ marginLeft: 'auto' }} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Audit log */}
            <RoleGuard allowedRoles={['Admin', 'Finance', 'Management']}>
              <Card title="System Audit Trace">
                <div className="space-y-3">
                  {auditLogs.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock size={22} className="mx-auto text-text-muted mb-2 opacity-40" />
                      <p className="text-xs text-text-muted font-bold uppercase tracking-widest">No Logs</p>
                    </div>
                  ) : auditLogs.map(log => (
                    <div key={log.audit_id} className="p-3 bg-bg-secondary/50 rounded-xl border border-border/50 hover:border-primary/20 transition-all">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">{log.action_type}</span>
                        <span className="text-[9px] text-text-muted font-bold">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-text-primary leading-tight">{log.description}</p>
                      <div className="mt-1.5 text-[9px] text-text-secondary font-medium">By: {log.performed_by_name}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </RoleGuard>
          </div>
        </div>
      </div>

      {/* Advance Workflow Modal */}
      {showAdvance && (
        <AdvanceModal
          stages={stages}
          currentStep={currentStep}
          onSubmit={handleAdvanceWorkflow}
          onClose={() => setShowAdvance(false)}
          loading={advancing}
        />
      )}
    </AppShell>
  );
};

const DetailItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 group">
    <div className="mt-1 text-text-muted group-hover:text-primary transition-colors">{icon}</div>
    <div>
      <span className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-0.5">{label}</span>
      <span className="text-sm font-bold text-text-primary">{value || '—'}</span>
    </div>
  </div>
);

export default OrderDetail;
