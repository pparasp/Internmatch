import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return <AuthLayout title="Welcome back" subtitle="Sign in to your InternMatch account">
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-white/60 mb-2">Email</label>
        <div className="relative">
          <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            className="input-field pl-10" placeholder="you@example.com" required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Password</label>
        <div className="relative">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type={showPw ? 'text' : 'password'} value={password}
            onChange={e => setPassword(e.target.value)}
            className="input-field pl-10 pr-10" placeholder="••••••••" required
          />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
            {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
          </button>
        </div>
      </div>
      <button type="submit" className="btn-primary w-full py-3 group" disabled={loading}>
        {loading ? 'Signing in…' : <>Sign In <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/></>}
      </button>
    </form>
    <p className="text-center text-sm text-white/40 mt-6">
      No account?{' '}
      <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium">Create one free</Link>
    </p>
  </AuthLayout>;
}

export function RegisterPage() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'student' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      toast.success('Account created! Welcome to InternMatch 🚀');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return <AuthLayout title="Create account" subtitle="Start matching with your dream internship">
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-white/60 mb-2">Full name</label>
        <input type="text" value={form.name} onChange={set('name')}
          className="input-field" placeholder="Alex Johnson" required />
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Email</label>
        <input type="email" value={form.email} onChange={set('email')}
          className="input-field" placeholder="you@example.com" required />
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Password</label>
        <div className="relative">
          <input type={showPw ? 'text' : 'password'} value={form.password}
            onChange={set('password')} className="input-field pr-10"
            placeholder="Min. 6 characters" required />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
            {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
          </button>
        </div>
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">I am a…</label>
        <select value={form.role} onChange={set('role')}
          className="input-field bg-surface-700">
          <option value="student">Student / Job Seeker</option>
          <option value="employer">Employer / Recruiter</option>
        </select>
      </div>
      <button type="submit" className="btn-primary w-full py-3 group" disabled={loading}>
        {loading ? 'Creating account…' : <>Create Account <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/></>}
      </button>
    </form>
    <p className="text-center text-sm text-white/40 mt-6">
      Have an account?{' '}
      <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
    </p>
  </AuthLayout>;
}

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-700/20 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-700/15 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <Link to="/" className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-blue-600 flex items-center justify-center shadow-glow-sm">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl text-white">InternMatch</span>
        </Link>

        <div className="glass rounded-2xl p-8">
          <h1 className="font-display text-2xl font-bold text-white mb-1">{title}</h1>
          <p className="text-white/40 text-sm mb-7">{subtitle}</p>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

export default LoginPage;
import { LoginPage as LP, RegisterPage as RP } from './LoginRegister';
