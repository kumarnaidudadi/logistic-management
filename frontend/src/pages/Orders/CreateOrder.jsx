import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Box, CheckCircle2, Info } from 'lucide-react';

const CreateOrder = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [locations, setLocations] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    order_details: '', order_type: '', responsible_department: '',
    vendor_id: '', location_id: ''
  });

  useEffect(() => {
    Promise.all([api.get('/vendors'), api.get('/locations')])
      .then(([v, l]) => { setVendors(v.data); setLocations(l.data); })
      .catch(() => { });
  }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.order_details.trim()) return toast.error('Order details are required');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        vendor_id: form.vendor_id || null,
        location_id: form.location_id || null,
      };
      const res = await api.post('/orders', payload);
      toast.success(`Order Manifest #${res.data.order_id} recorded successfully.`);
      navigate(`/orders/${res.data.order_id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Order Registration">
      <div className="space-y-6 max-w-4xl">
        {/* Navigation */}
        <Link to="/orders" className="flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary transition-colors w-fit">
          <ArrowLeft size={16} /> Returns to Listing
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form Area */}
          <div className="lg:col-span-2">
            <Card title="Order Logistics Specification">
              <form onSubmit={handleSubmit} className="space-y-6">
                <Textarea 
                   label="Service Details & Description"
                   name="order_details"
                   value={form.order_details}
                   onChange={handleChange}
                   required
                   placeholder="Describe payload, special instructions, and dimensions..."
                   rows={5}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select 
                    label="Order Priority Type"
                    name="order_type"
                    value={form.order_type}
                    onChange={handleChange}
                    required
                    options={['Standard', 'Express', 'Bulk', 'Fragile', 'Perishable', 'Oversized'].map(t => ({ value: t, label: t }))}
                  />
                  <Select 
                    label="Processing Department"
                    name="responsible_department"
                    value={form.responsible_department}
                    onChange={handleChange}
                    required
                    options={['Operations', 'Warehouse', 'Transport', 'Finance', 'Sales'].map(d => ({ value: d, label: d }))}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select 
                    label="Assign Carrier / Vendor"
                    name="vendor_id"
                    value={form.vendor_id}
                    onChange={handleChange}
                    placeholder="Search vendor registry..."
                    options={vendors.map(v => ({ value: v.vendor_id, label: v.vendor_name }))}
                  />
                  <Select 
                    label="Destination Site"
                    name="location_id"
                    value={form.location_id}
                    onChange={handleChange}
                    placeholder="Search location registry..."
                    options={locations.map(l => ({ value: l.location_id, label: l.location_name }))}
                  />
                </div>

                <div className="flex gap-4 pt-4 border-t border-border">
                  <Button type="button" variant="secondary" onClick={() => navigate('/orders')} className="flex-1">
                    Cancel Manifest
                  </Button>
                  <Button type="submit" loading={submitting} className="flex-1">
                    Register Order
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          {/* Guidelines Sidebar */}
          <div className="space-y-6">
            <Card className="bg-primary-light/10 border-primary/20">
               <div className="space-y-4">
                  <div className="flex items-center gap-2 text-primary">
                     <Box size={20} className="shrink-0" />
                     <h3 className="text-sm font-black uppercase tracking-widest">Entry Guide</h3>
                  </div>
                  <ul className="space-y-3">
                     <GuideStep step="1" text="Ensure all dimensional measurements are documented the details section." />
                     <GuideStep step="2" text="Select the appropriate Priority Type to trigger logistical routing." />
                     <GuideStep step="3" text="Assigning a vendor immediately notifies their dispatch office." />
                  </ul>
               </div>
            </Card>

            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-3 shadow-sm">
               <Info size={18} className="text-emerald-600 shrink-0" />
               <p className="text-xs font-medium text-emerald-800 leading-relaxed">
                  Registering an order creates an immutable audit entry in the compliance ledger.
               </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

const GuideStep = ({ step, text }) => (
  <li className="flex gap-3 items-start">
    <span className="w-5 h-5 rounded bg-primary text-white flex items-center justify-center text-[10px] font-black shrink-0">{step}</span>
    <span className="text-xs text-text-secondary leading-normal font-medium">{text}</span>
  </li>
);

export default CreateOrder;
