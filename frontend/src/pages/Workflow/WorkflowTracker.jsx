import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  GitBranch, ChevronRight, RefreshCcw, Search,
  X, Filter, Package, ClipboardList, Warehouse,
  Truck, ReceiptText, CheckCircle2, ArrowRight,
  Eye, SlidersHorizontal, Hash
} from 'lucide-react';

/* ─── Stage Config ─── */
const STAGES = [
  {
    key: 'Order Intake',
    label: 'Order Intake',
    short: 'Intake',
    icon: Package,
    statuses: ['Created'],
    gradient: 'linear-gradient(135deg,#7C3AED,#9333EA)',
    lightBg: '#F5F3FF',
    lightText: '#6D28D9',
    lightBorder: '#DDD6FE',
    dotColor: '#7C3AED',
    accentBg: '#EDE9FE',
    step: 1,
  },
  {
    key: 'Operations Review',
    label: 'Operations Review',
    short: 'Ops Review',
    icon: ClipboardList,
    statuses: ['Processing'],
    gradient: 'linear-gradient(135deg,#2563EB,#0EA5E9)',
    lightBg: '#EFF6FF',
    lightText: '#1D4ED8',
    lightBorder: '#BFDBFE',
    dotColor: '#2563EB',
    accentBg: '#DBEAFE',
    step: 2,
  },
  {
    key: 'Warehouse Planning',
    label: 'Warehouse Planning',
    short: 'Warehouse',
    icon: Warehouse,
    statuses: ['Assigned'],
    gradient: 'linear-gradient(135deg,#D97706,#F59E0B)',
    lightBg: '#FFFBEB',
    lightText: '#B45309',
    lightBorder: '#FDE68A',
    dotColor: '#D97706',
    accentBg: '#FEF3C7',
    step: 3,
  },
  {
    key: 'Transport Coordination',
    label: 'Transport Coordination',
    short: 'Transport',
    icon: Truck,
    statuses: ['InTransit', 'Dispatched'],
    gradient: 'linear-gradient(135deg,#0D9488,#10B981)',
    lightBg: '#F0FDFA',
    lightText: '#0F766E',
    lightBorder: '#99F6E4',
    dotColor: '#0D9488',
    accentBg: '#CCFBF1',
    step: 4,
  },
  {
    key: 'Finance Billing',
    label: 'Finance & Billing',
    short: 'Billing',
    icon: ReceiptText,
    statuses: ['Delivered'],
    gradient: 'linear-gradient(135deg,#E11D48,#F43F5E)',
    lightBg: '#FFF1F2',
    lightText: '#BE123C',
    lightBorder: '#FECDD3',
    dotColor: '#E11D48',
    accentBg: '#FFE4E6',
    step: 5,
  },
  {
    key: 'Completed',
    label: 'Completed',
    short: 'Completed',
    icon: CheckCircle2,
    statuses: ['Completed'],
    gradient: 'linear-gradient(135deg,#059669,#10B981)',
    lightBg: '#ECFDF5',
    lightText: '#047857',
    lightBorder: '#A7F3D0',
    dotColor: '#059669',
    accentBg: '#D1FAE5',
    step: 6,
  },
];

const getStageForOrder = (status) =>
  STAGES.find(s => s.statuses.includes(status)) || null;

const getStageStep = (status) => {
  const s = getStageForOrder(status);
  return s ? s.step : 0;
};

/* ─── Workflow Modal (rendered via Portal to escape overflow) ─── */
const OrderWorkflowModal = ({ order, onClose }) => {
  const currentStep = getStageStep(order.current_status);

  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const modal = (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        background: 'rgba(15,23,42,0.55)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '1.25rem',
          boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
          width: '100%',
          maxWidth: '680px',
          overflow: 'hidden',
          animation: 'modalIn .22s cubic-bezier(.34,1.56,.64,1) both',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#1E293B,#334155)', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GitBranch size={18} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>Order Workflow</p>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Hash size={13} style={{ opacity: 0.6 }} />
                {order.order_id}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.12)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Order info strip */}
        <div style={{ padding: '0.75rem 1.5rem', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <p style={{ margin: 0, fontSize: 13, color: '#475569', fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {order.order_details || 'No description provided'}
          </p>
          <StatusBadge status={order.current_status} />
        </div>

        {/* Stepper body */}
        <div style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: 10, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.12em', margin: '0 0 1.25rem' }}>Pipeline Progress</p>

          {/* Horizontal stepper */}
          <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: 4 }}>
            {STAGES.map((stage, idx) => {
              const StageIcon = stage.icon;
              const isCompleted = currentStep > stage.step;
              const isCurrent = currentStep === stage.step;
              const isPending = currentStep < stage.step;
              const isLast = idx === STAGES.length - 1;

              return (
                <React.Fragment key={stage.key}>
                  {/* Step node */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: 80 }}>
                    <div style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      background: isCompleted || isCurrent ? stage.gradient : '#F1F5F9',
                      border: isCurrent ? `3px solid ${stage.dotColor}` : '2px solid transparent',
                      boxShadow: isCurrent ? `0 0 0 4px ${stage.dotColor}22, 0 4px 12px ${stage.dotColor}44` : isCompleted ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
                      transition: 'all 0.3s',
                    }}>
                      {isCompleted
                        ? <CheckCircle2 size={20} color="#fff" />
                        : <StageIcon size={17} color={isPending ? '#CBD5E1' : '#fff'} />
                      }
                    </div>

                    <div style={{ textAlign: 'center', marginTop: 8, padding: '0 4px' }}>
                      <p style={{ margin: 0, fontSize: 10, fontWeight: 800, color: isPending ? '#CBD5E1' : '#334155', lineHeight: 1.3 }}>
                        {stage.short}
                      </p>
                      {isCurrent && (
                        <span style={{
                          display: 'inline-block',
                          marginTop: 4,
                          fontSize: 8,
                          fontWeight: 900,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: stage.lightBg,
                          color: stage.lightText,
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                        }}>
                          Current
                        </span>
                      )}
                      {isCompleted && (
                        <span style={{ display: 'inline-block', marginTop: 4, fontSize: 8, fontWeight: 700, color: '#94A3B8' }}>Done</span>
                      )}
                    </div>
                  </div>

                  {/* Connector */}
                  {!isLast && (
                    <div style={{ display: 'flex', alignItems: 'center', paddingTop: 14, flexShrink: 0 }}>
                      <div style={{
                        width: 20,
                        height: 2,
                        borderRadius: 2,
                        background: currentStep > stage.step ? stage.dotColor : '#E2E8F0',
                        transition: 'background 0.3s',
                      }} />
                      <ArrowRight size={10} color={currentStep > stage.step ? stage.dotColor : '#CBD5E1'} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Progress bar */}
          <div style={{ height: 4, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden', marginBottom: '1.25rem' }}>
            <div style={{
              height: '100%',
              width: `${((currentStep - 1) / (STAGES.length - 1)) * 100}%`,
              background: getStageForOrder(order.current_status)?.gradient || '#94A3B8',
              borderRadius: 99,
              transition: 'width 0.6s',
            }} />
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid #F1F5F9' }}>
            <p style={{ margin: 0, fontSize: 12, color: '#94A3B8' }}>
              Created {new Date(order.created_date).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <Link
              to={`/orders/${order.order_id}`}
              onClick={onClose}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#2563EB', textDecoration: 'none' }}
            >
              <Eye size={13} />
              View Full Details
            </Link>
          </div>
        </div>
      </div>

      {/* Keyframe animation injected once */}
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.92) translateY(12px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );

  return createPortal(modal, document.body);
};

/* ─── Main WorkflowTracker ─── */
const WorkflowTracker = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStageFilter, setActiveStageFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewMode, setViewMode] = useState(user?.role !== 'Admin' ? 'actionable' : 'all');

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch {
      toast.error('Failed to sync workflow data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const pendingMap = {
    Operations: ['Created', 'Processing'],
    Warehouse: ['Assigned'],
    Transport: ['Dispatched', 'InTransit'],
    Finance: ['Delivered']
  };

  const doneMap = {
    Operations: ['Assigned'],
    Warehouse: ['Dispatched', 'InTransit'],
    Transport: ['Delivered'],
    Finance: ['Completed']
  };

  const filteredOrders = useMemo(() => {
    let result = orders;

    // View Mode Filter
    if (viewMode === 'actionable' && user?.role && user.role !== 'Admin') {
      const allowed = pendingMap[user.role] || [];
      result = result.filter(o => allowed.includes(o.current_status));
    } else if (viewMode === 'mine' && user?.role) {
      const doneStatuses = doneMap[user.role] || [];
      result = result.filter(o => doneStatuses.includes(o.current_status));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(o =>
        String(o.order_id).toLowerCase().includes(q) ||
        (o.order_details || '').toLowerCase().includes(q)
      );
    }
    if (activeStageFilter !== 'All') {
      const stage = STAGES.find(s => s.key === activeStageFilter);
      if (stage) result = result.filter(o => stage.statuses.includes(o.current_status));
    }
    return result;
  }, [orders, searchQuery, activeStageFilter, viewMode, user]);


  const isFiltering = searchQuery || activeStageFilter !== 'All';

  return (
    <AppShell title="Workflow Tracker">
      <div className="space-y-5">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-text-primary">Operational Pipeline</h2>
            <p className="text-sm text-text-secondary mt-0.5">
              Track orders across all logistical stages. Click any card to view its workflow.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user?.role !== 'Admin' && (
              <div className="bg-white rounded-lg p-1 border border-slate-200 shadow-sm flex text-xs font-bold mr-2">
                <button 
                  onClick={() => setViewMode('actionable')}
                  className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'actionable' ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  My Actionable
                </button>
                <button 
                  onClick={() => setViewMode('mine')}
                  className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'mine' ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  Handled By Me
                </button>
                <button 
                  onClick={() => setViewMode('all')}
                  className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'all' ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  All Orders
                </button>
              </div>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchOrders}
              loading={loading}
              leftIcon={<RefreshCcw size={14} />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* ── Search + Stage Filters ── */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <Search size={14} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by order # or description…"
              className="w-full pl-8 pr-8 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-text-primary placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={13} />
              </button>
            )}
          </div>

          <div className="hidden sm:block w-px h-7 bg-slate-200 self-center" />

          {/* Stage filter chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="flex items-center gap-1 text-[11px] text-slate-400 font-bold mr-0.5">
              <SlidersHorizontal size={12} /> Stage:
            </span>
            {/* All chip */}
            <button
              onClick={() => setActiveStageFilter('All')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border ${
                activeStageFilter === 'All'
                  ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
              }`}
            >
              All <span className={`ml-1 text-[9px] px-1.5 py-0.5 rounded-full font-black ${activeStageFilter === 'All' ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{orders.length}</span>
            </button>
            {STAGES.map(stage => {
              const count = orders.filter(o => stage.statuses.includes(o.current_status)).length;
              const isActive = activeStageFilter === stage.key;
              return (
                <button
                  key={stage.key}
                  onClick={() => setActiveStageFilter(isActive ? 'All' : stage.key)}
                  style={isActive ? { background: stage.lightBg, color: stage.lightText, borderColor: stage.lightBorder } : {}}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border ${
                    isActive ? 'shadow-sm' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {stage.short}{' '}
                  <span
                    style={isActive ? { background: stage.accentBg, color: stage.lightText } : {}}
                    className={`ml-1 text-[9px] px-1.5 py-0.5 rounded-full font-black ${!isActive && 'bg-slate-100 text-slate-500'}`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results summary */}
        {isFiltering && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Filter size={12} />
            Showing <span className="font-bold text-slate-700">{filteredOrders.length}</span> of {orders.length} orders
            {searchQuery && <span className="text-slate-400">matching "<span className="font-semibold text-slate-600">{searchQuery}</span>"</span>}
            <button onClick={() => { setSearchQuery(''); setActiveStageFilter('All'); }} className="ml-1 font-bold text-primary hover:underline">
              Clear all
            </button>
          </div>
        )}

        {/* ── Order Based Workflow List ── */}
        <div className="space-y-4">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
            ))
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-slate-200">
              <ClipboardList size={40} className="text-slate-300 mb-4" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">No Orders Found</p>
            </div>
          ) : (
            filteredOrders.map(order => {
              const currentStep = getStageStep(order.current_status);
              return (
                <div 
                  key={order.order_id} 
                  onClick={() => setSelectedOrder(order)}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group"
                >
                  {/* Order Info Row */}
                  <div className="flex flex-col md:flex-row justify-between gap-4 mb-6 pb-5 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <h3 className="text-lg font-black text-slate-800 flex items-center gap-1 group-hover:text-primary transition-colors">
                          <Hash size={18} className="text-slate-400" />
                          {order.order_id}
                        </h3>
                        <StatusBadge status={order.current_status} />
                      </div>
                      <p className="text-sm text-slate-500 font-medium line-clamp-1 max-w-2xl">
                        {order.order_details || 'No description provided'}
                      </p>
                    </div>
                    <div className="text-left md:text-right flex flex-col md:items-end">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Created on</span>
                      <span className="text-sm font-semibold text-slate-700">
                        {new Date(order.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Stepper for Order */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', overflowX: 'auto', paddingBottom: 4 }}>
                    {STAGES.map((stage, idx) => {
                      const StageIcon = stage.icon;
                      const isCompleted = currentStep > stage.step;
                      const isCurrent = currentStep === stage.step;
                      const isPending = currentStep < stage.step;
                      const isLast = idx === STAGES.length - 1;

                      return (
                        <React.Fragment key={stage.key}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, minWidth: 100 }}>
                            <div style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: isCompleted || isCurrent ? stage.gradient : '#F8FAFC',
                              border: isCurrent ? `2px solid ${stage.dotColor}` : '2px solid transparent',
                              boxShadow: isCurrent ? `0 0 0 4px ${stage.dotColor}1A, 0 4px 12px ${stage.dotColor}33` : isCompleted ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                              transition: 'all 0.3s',
                            }}>
                              {isCompleted ? <CheckCircle2 size={20} color="#fff" /> : <StageIcon size={18} color={isPending ? '#94A3B8' : '#fff'} />}
                            </div>
                            <div style={{ textAlign: 'center', marginTop: 10 }}>
                              <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: isPending ? '#94A3B8' : '#334155', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.2 }}>
                                {stage.short}
                              </p>
                              {isCurrent && (
                                <span style={{
                                  display: 'inline-block',
                                  marginTop: 6,
                                  fontSize: 9,
                                  fontWeight: 900,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: stage.lightBg,
                                  color: stage.lightText,
                                  textTransform: 'uppercase',
                                }}>
                                  Current
                                </span>
                              )}
                            </div>
                          </div>
                          {!isLast && (
                            <div style={{ display: 'flex', alignItems: 'center', paddingTop: 20, flexShrink: 0, flex: 1.5, paddingLeft: 8, paddingRight: 8 }}>
                              <div style={{
                                flex: 1,
                                height: 3,
                                background: currentStep > stage.step ? stage.dotColor : '#E2E8F0',
                                borderRadius: 3,
                                position: 'relative'
                              }}>
                                {/* Animated active progress bar if current step is after this one */}
                                {currentStep > stage.step && (
                                  <div style={{
                                    position: 'absolute', inset: 0, background: stage.gradient, borderRadius: 3
                                  }} />
                                )}
                              </div>
                              <ArrowRight size={14} color={currentStep > stage.step ? stage.dotColor : '#CBD5E1'} style={{ marginLeft: -4, background: '#fff', borderRadius: '50%' }} />
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Modal rendered via Portal — outside overflow containers */}
      {selectedOrder && (
        <OrderWorkflowModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </AppShell>
  );
};

export default WorkflowTracker;
