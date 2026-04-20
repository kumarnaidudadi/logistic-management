import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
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
    statuses: ['Processing', 'Assigned'],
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
    statuses: ['Processing'],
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
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStageFilter, setActiveStageFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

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

  const filteredOrders = useMemo(() => {
    let result = orders;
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
  }, [orders, searchQuery, activeStageFilter]);

  const getStageOrders = (stage) =>
    filteredOrders.filter(o => stage.statuses.includes(o.current_status));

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

        {/* ── Kanban Board (always horizontal scroll) ── */}
        <div style={{ overflowX: 'auto', paddingBottom: 12, marginLeft: -4, marginRight: -4, paddingLeft: 4, paddingRight: 4 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(210px, 1fr))', gap: 14, minWidth: 1100 }}>
            {STAGES.map((stage) => {
              const StageIcon = stage.icon;
              const stageOrders = getStageOrders(stage);
              const isActive = activeStageFilter === stage.key;
              const isDimmed = activeStageFilter !== 'All' && !isActive;

              return (
                <div
                  key={stage.key}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    opacity: isDimmed ? 0.38 : 1,
                    transition: 'opacity 0.25s',
                  }}
                >
                  {/* Column header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1.5px solid ${isActive ? stage.lightBorder : '#E5E7EB'}`,
                    background: isActive ? stage.lightBg : '#fff',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: stage.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: `0 2px 6px ${stage.dotColor}44`,
                      }}>
                        <StageIcon size={13} color="#fff" />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: isActive ? stage.lightText : '#374151', textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.2 }}>
                          {stage.short}
                        </p>
                        <p style={{ margin: 0, fontSize: 9, color: '#9CA3AF', fontWeight: 500 }}>Step {stage.step} of 5</p>
                      </div>
                    </div>
                    <span style={{
                      fontSize: 10,
                      fontWeight: 900,
                      padding: '3px 8px',
                      borderRadius: 99,
                      background: isActive ? stage.accentBg : '#F3F4F6',
                      color: isActive ? stage.lightText : '#6B7280',
                    }}>
                      {stageOrders.length}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ height: 3, background: '#F3F4F6', borderRadius: 99, overflow: 'hidden', margin: '0 2px' }}>
                    <div style={{
                      height: '100%',
                      width: orders.length > 0 ? `${(stageOrders.length / orders.length) * 100}%` : '0%',
                      background: stage.gradient,
                      borderRadius: 99,
                      transition: 'width 0.5s',
                    }} />
                  </div>

                  {/* Order cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 380 }}>
                    {loading ? (
                      [...Array(3)].map((_, i) => (
                        <div key={i} style={{ height: 88, background: '#fff', borderRadius: 12, border: '1px solid #E5E7EB', animation: 'pulse 1.5s infinite' }} />
                      ))
                    ) : stageOrders.length === 0 ? (
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '3rem 1rem',
                        background: '#FAFAFA',
                        borderRadius: 12,
                        border: '1.5px dashed #E5E7EB',
                      }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                          <StageIcon size={16} color="#D1D5DB" />
                        </div>
                        <p style={{ margin: 0, fontSize: 9, fontWeight: 800, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Empty Stage</p>
                      </div>
                    ) : (
                      stageOrders.map(order => (
                        <button
                          key={order.order_id}
                          onClick={() => setSelectedOrder(order)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: '#fff',
                            border: '1.5px solid #E5E7EB',
                            borderRadius: 12,
                            padding: '12px 14px',
                            cursor: 'pointer',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                            transition: 'border-color 0.15s, box-shadow 0.15s, transform 0.12s',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.borderColor = stage.dotColor;
                            e.currentTarget.style.boxShadow = `0 4px 14px ${stage.dotColor}22`;
                            e.currentTarget.style.transform = 'translateY(-1px)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = '#E5E7EB';
                            e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          {/* Top row */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: stage.dotColor, display: 'inline-block', flexShrink: 0 }} />
                              <span style={{ fontSize: 12, fontWeight: 900, color: '#1E293B', letterSpacing: '-0.01em' }}>
                                #{order.order_id}
                              </span>
                            </div>
                            <ChevronRight size={13} color="#CBD5E1" />
                          </div>

                          {/* Description */}
                          <p style={{
                            margin: '0 0 10px',
                            fontSize: 11,
                            color: '#64748B',
                            lineHeight: 1.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}>
                            {order.order_details || <em style={{ color: '#CBD5E1' }}>No description</em>}
                          </p>

                          {/* Bottom row */}
                          <div style={{ paddingTop: 8, borderTop: '1px dashed #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <StatusBadge status={order.current_status} />
                            <span style={{ fontSize: 9, fontWeight: 700, color: '#9CA3AF' }}>
                              {new Date(order.created_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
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
