import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import { 
  Package, Clock, AlertTriangle, CheckCircle, 
  TrendingUp, DollarSign, RefreshCw, ArrowUpRight 
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/summary');
      setData(res.data);
      setError('');
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <AppShell title="Dashboard">
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Welcome back, {user?.name?.split(' ')[0]} 👋</h2>
            <p className="text-text-secondary mt-1">Here's a summary of logistics operations for today.</p>
          </div>
          <button 
            onClick={fetchData} 
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover bg-primary-light px-4 py-2 rounded-full transition-all"
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            label="Total Orders" 
            value={data?.totalOrders} 
            icon={<Package className="text-blue-600" />} 
            trend="+12%" 
            loading={loading}
          />
          <StatCard 
            label="Pending Orders" 
            value={data?.pendingOrders} 
            icon={<Clock className="text-amber-600" />} 
            loading={loading}
          />
          <StatCard 
            label="Delayed Orders" 
            value={data?.delayedOrders} 
            icon={<AlertTriangle className="text-red-600" />} 
            warning={data?.delayedOrders > 0}
            loading={loading}
          />
          <StatCard 
            label="Competed (Month)" 
            value={data?.completedThisMonth} 
            icon={<CheckCircle className="text-emerald-600" />} 
            loading={loading}
          />
        </div>

        {/* Financial Highlights (Role Based) */}
        {(user?.role === 'Finance' || user?.role === 'Admin') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="Revenue Growth" className="flex-1">
              <div className="flex items-end gap-4 mt-2">
                <span className="text-3xl font-bold text-text-primary">
                  {data?.revenueThisMonth ? `₹${Number(data.revenueThisMonth).toLocaleString('en-IN')}` : '₹0'}
                </span>
                <span className="flex items-center gap-1 text-emerald-600 text-sm font-bold mb-1">
                  <TrendingUp size={14} /> 8.4%
                </span>
              </div>
              <p className="text-text-secondary text-sm mt-2">Collected revenue for the current month.</p>
            </Card>
            <Card title="Unpaid Invoices" className="flex-1">
              <div className="flex items-end gap-4 mt-2">
                <span className="text-3xl font-bold text-text-primary">{data?.unpaidInvoices || 0}</span>
                <span className="text-text-secondary text-sm font-medium mb-1">Outstanding payments</span>
              </div>
              <p className="text-text-secondary text-sm mt-2">Invoices awaiting collection processing.</p>
            </Card>
          </div>
        )}

        {/* Recent Orders Table */}
        <Card title="Recent Activity" subtitle="A quick overview of the latest orders and their current status." noPadding>
          <div className="overflow-x-auto">
            <table className="styled-table !border-none">
              <thead>
                <tr>
                  <th className="!bg-white">Order ID</th>
                  <th className="!bg-white">Description</th>
                  <th className="!bg-white">Service Type</th>
                  <th className="!bg-white">Status</th>
                  <th className="!bg-white">Date</th>
                  <th className="!bg-white text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan={6} className="py-4 px-6"><div className="h-4 bg-gray-100 rounded w-full animate-pulse" /></td>
                    </tr>
                  ))
                ) : data?.recentOrders?.length > 0 ? (
                  data.recentOrders.map(order => (
                    <tr key={order.order_id}>
                      <td className="font-mono text-xs font-bold text-primary">
                        <Link to={`/orders/${order.order_id}`} className="hover:underline">
                          #{order.order_id}
                        </Link>
                      </td>
                      <td className="max-w-xs truncate text-text-secondary">{order.order_details}</td>
                      <td className="text-text-secondary text-xs font-medium uppercase tracking-wider">{order.order_type || 'Standard'}</td>
                      <td><StatusBadge status={order.current_status} /></td>
                      <td className="text-text-secondary text-sm">{new Date(order.created_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                      <td className="text-right">
                        <Link 
                          to={`/orders/${order.order_id}`} 
                          className="text-primary hover:text-primary-hover font-semibold text-sm"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-text-muted">No recent orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
};

/* Internal Stat Component for Dashboard */
const StatCard = ({ label, value, icon, trend, warning, loading }) => (
  <Card className={`${warning ? 'ring-1 ring-red-100' : ''}`} noPadding>
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-full bg-bg-secondary flex items-center justify-center">
          {icon}
        </div>
        {trend && (
          <span className="flex items-center gap-0.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            <ArrowUpRight size={10} /> {trend}
          </span>
        )}
      </div>
      <p className="text-text-secondary text-xs font-bold uppercase tracking-wider">{label}</p>
      <h3 className="text-2xl font-bold text-text-primary mt-1">
        {loading ? <div className="h-7 bg-bg-secondary rounded w-16 animate-pulse" /> : value ?? '0'}
      </h3>
    </div>
  </Card>
);

export default Dashboard;
