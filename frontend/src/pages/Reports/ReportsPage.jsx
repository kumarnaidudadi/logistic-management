import React, { useState } from 'react';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FileSpreadsheet, FileText, Download, Shield } from 'lucide-react';

const ReportsPage = () => {
  const [downloading, setDownloading] = useState(null);

  const handleDownload = async (path, filename) => {
    try {
      setDownloading(path);
      const response = await api.get(path, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`${filename} generated and downloaded.`);
    } catch (err) {
      toast.error('Could not generate report. Please contact system admin.');
    } finally {
      setDownloading(null);
    }
  };

  const reports = [
    { 
      label: 'Operational Bulk Export', 
      desc: 'Comprehensive Excel export of all system orders with linked vendor and location tracking.', 
      file: 'lwms_orders.xlsx', 
      path: '/reports/orders/excel', 
      icon: FileSpreadsheet, 
      color: 'bg-emerald-50 text-emerald-600' 
    },
    { 
      label: 'Audit-Ready Order Summary', 
      desc: 'A non-editable PDF document summarizing active order lifecycles and current statuses.', 
      file: 'lwms_orders.pdf', 
      path: '/reports/orders/pdf', 
      icon: FileText, 
      color: 'bg-red-50 text-red-600' 
    },
    { 
      label: 'Financial Reconciliation', 
      desc: 'Raw invoice and payment data formatted for accounting software import and manual reconciliation.', 
      file: 'lwms_finance.xlsx', 
      path: '/reports/finance/excel', 
      icon: FileSpreadsheet, 
      color: 'bg-blue-50 text-blue-600' 
    },
  ];

  return (
    <AppShell title="System Reports">
      <div className="space-y-8 max-w-6xl">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-text-primary tracking-tight">Data Intelligence</h2>
            <p className="text-text-secondary mt-1">Export high-fidelity reports for operational transparency and audit compliance.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 border border-primary/10 rounded-full">
             <Shield size={14} className="text-primary" />
             <span className="text-[10px] font-black text-primary uppercase tracking-widest">Authorized Export Access Only</span>
          </div>
        </div>

        {/* Report Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((r) => (
            <Card key={r.path} className="group hover:ring-2 hover:ring-primary/10 transition-all duration-300">
              <div className="space-y-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${r.color}`}>
                  <r.icon size={24} />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-text-primary leading-tight">{r.label}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed h-12 overflow-hidden line-clamp-2">
                    {r.desc}
                  </p>
                </div>

                <Button 
                  onClick={() => handleDownload(r.path, r.file)}
                  variant="secondary"
                  className="w-full justify-center group-hover:bg-primary group-hover:text-white transition-colors"
                  leftIcon={<Download size={16} />}
                  loading={downloading === r.path}
                >
                  {downloading === r.path ? 'Generating...' : 'Download Report'}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Info Box */}
        <div className="p-6 bg-white border border-border rounded-2xl flex items-start gap-4 shadow-soft">
           <div className="mt-1 text-primary">
              <FileSpreadsheet size={20} />
           </div>
           <div>
              <h4 className="text-sm font-bold text-text-primary uppercase tracking-wider">Custom Exports</h4>
              <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                If the standard reports above do not meet your specific requirements, please submit a request to the <strong>Warehouse Analytics team</strong> for a custom SQL data dump or tailored visualization.
              </p>
           </div>
        </div>
      </div>
    </AppShell>
  );
};

export default ReportsPage;
