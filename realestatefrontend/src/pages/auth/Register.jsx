import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input, Select, Button, Alert } from '../../components/ui';
import { Home, User, Mail, Lock, Phone } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', role: 'buyer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    setError(''); setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, phone: form.phone, role: form.role });
      navigate('/properties');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-5/12 bg-gradient-to-br from-slate-900 via-primary-900 to-primary-800 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">EstateHub</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Join Thousands of<br />Happy Users</h1>
          <p className="text-white/60 text-lg">List your property, find tenants, or discover your dream home—all in one place.</p>
        </div>
        <p className="text-white/30 text-sm">© 2025 EstateHub. All rights reserved.</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">EstateHub</span>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Create account</h2>
            <p className="text-gray-500 text-sm mb-7">Sign up to get started</p>

            <Alert message={error} onClose={() => setError('')} className="mb-5" />

            <form onSubmit={handleSubmit}>
              <div className="relative mb-4">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Full Name" value={form.name} onChange={set('name')} required className="input pl-10" />
              </div>
              <div className="relative mb-4">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" placeholder="Email address" value={form.email} onChange={set('email')} required className="input pl-10" />
              </div>
              <div className="relative mb-4">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="tel" placeholder="Phone number" value={form.phone} onChange={set('phone')} className="input pl-10" />
              </div>

              <div className="mb-4">
                <label className="label">Register as</label>
                <div className="grid grid-cols-2 gap-3">
                  {['buyer', 'agent'].map(r => (
                    <button
                      key={r} type="button"
                      onClick={() => setForm(f => ({ ...f, role: r }))}
                      className={`py-3 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${form.role === r ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                    >
                      {r === 'buyer' ? '🏠 Buyer' : '🏢 Agent'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mb-4">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required className="input pl-10" />
              </div>
              <div className="relative mb-6">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={set('confirmPassword')} required className="input pl-10" />
              </div>

              <Button type="submit" className="w-full justify-center" size="lg" loading={loading}>
                Create Account
              </Button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-5">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
