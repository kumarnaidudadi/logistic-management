import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Truck, Mail, Lock, Eye, EyeOff, Loader2, User, Phone, UserPlus, LogIn, Info } from 'lucide-react';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <Input 
          label="Email Address" 
          type="email" 
          placeholder="name@company.com" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <div className="relative">
          <Input 
            label="Password" 
            type={showPass ? 'text' : 'password'} 
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button 
            type="button" 
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-[34px] text-text-muted hover:text-text-primary transition-colors"
          >
            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <Button type="submit" className="w-full py-3" loading={loading}>
        Sign In to Platform
      </Button>

      <div className="text-center">
        <p className="text-xs text-text-muted">
          Demo: <span className="font-semibold text-text-secondary">admin@lwms.com / Admin@123</span>
        </p>
      </div>
    </form>
  );
};

const RegisterForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    
    setSubmitting(true);
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('lwms_token', res.data.token);
      localStorage.setItem('lwms_user', JSON.stringify(res.data.user));
      toast.success(`Welcome, ${res.data.user.name}!`);
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-3 rounded-md bg-primary-light border border-blue-100 text-primary text-[11px] font-medium flex gap-2">
        <Info size={14} className="shrink-0" />
        <span>New accounts are assigned the <strong className="font-bold uppercase">Sales</strong> role by default. Admins can manage your permissions.</span>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      <Input label="Full Name" name="name" placeholder="John Doe" value={form.name} onChange={handleChange} required />
      <Input label="Email" name="email" type="email" placeholder="john@example.com" value={form.email} onChange={handleChange} required />
      <Input label="Phone" name="phone" placeholder="+91 XXXX XXX XXX" value={form.phone} onChange={handleChange} />
      <Input label="Password" name="password" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={handleChange} required />
      <Input label="Confirm Password" name="confirmPassword" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} required />

      <Button type="submit" className="w-full mt-2" loading={submitting} variant="primary">
        Create Account
      </Button>
    </form>
  );
};

const Login = () => {
  const [tab, setTab] = useState('login');

  return (
    <div className="min-h-screen bg-bg-secondary flex flex-col items-center justify-center p-6 relative">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="w-full max-w-md z-10">
        {/* Brand */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg mb-4">
            <Truck size={24} className="text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-text-primary tracking-tight">LWMS</h1>
          <p className="text-text-secondary text-sm font-medium mt-1 uppercase tracking-widest">Logistics Hub</p>
        </div>

        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-soft border border-border p-8 md:p-10">
          {/* Custom Tabs */}
          <div className="flex bg-bg-secondary p-1 rounded-xl mb-8">
            <button 
              onClick={() => setTab('login')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${tab === 'login' ? 'bg-white text-primary shadow-sm' : 'text-text-muted hover:text-text-secondary'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setTab('register')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${tab === 'register' ? 'bg-white text-primary shadow-sm' : 'text-text-muted hover:text-text-secondary'}`}
            >
              Register
            </button>
          </div>

          <h2 className="text-xl font-bold text-text-primary mb-6">
            {tab === 'login' ? 'Secure Login' : 'Start your journey'}
          </h2>

          {tab === 'login' ? <LoginForm /> : <RegisterForm />}

          <div className="mt-8 pt-6 border-t border-border text-center">
            <button 
              onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
              className="text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              {tab === 'login' ? "Don't have an account? Create one" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-10 text-center text-xs text-text-muted">
          &copy; {new Date().getFullYear()} Logistics Workflow Management System. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
