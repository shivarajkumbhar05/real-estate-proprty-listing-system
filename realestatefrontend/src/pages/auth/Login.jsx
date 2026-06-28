import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input, Button, Alert } from '../../components/ui';
import { Home, Mail, Lock } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/dashboard' : '/properties');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-slate-900 via-primary-900 to-primary-800 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">EstateHub</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Find Your<br />Dream Property
          </h1>
          <p className="text-white/60 text-lg leading-relaxed max-w-sm">
            Browse thousands of properties across India. Buy, rent, or list with ease.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[{ label: 'Properties', value: '10K+' }, { label: 'Happy Clients', value: '5K+' }, { label: 'Cities', value: '50+' }].map(s => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-4 text-center">
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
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
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h2>
            <p className="text-gray-500 text-sm mb-7">Sign in to your account</p>

            <Alert message={error} onClose={() => setError('')} className="mb-5" />

            <form onSubmit={handleSubmit}>
              <div className="relative mb-4">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email" placeholder="Email address" value={form.email}
                  onChange={set('email')} required
                  className="input pl-10"
                />
              </div>
              <div className="relative mb-6">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password" placeholder="Password" value={form.password}
                  onChange={set('password')} required
                  className="input pl-10"
                />
              </div>
              <Button type="submit" className="w-full justify-center" size="lg" loading={loading}>
                Sign In
              </Button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-5">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-600 font-semibold hover:underline">Register</Link>
            </p>

            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="text-xs text-gray-400 text-center mb-3 font-medium">Demo Credentials</p>
              <div className="space-y-2">
                {[
                  { role: 'Admin', email: 'admin@realestate.com', pass: 'Admin@123' },
                  { role: 'Agent', email: 'agent@realestate.com', pass: 'Agent@123' },
                  { role: 'Buyer', email: 'buyer@realestate.com', pass: 'Buyer@123' },
                ].map(d => (
                  <button
                    key={d.role}
                    type="button"
                    onClick={() => setForm({ email: d.email, password: d.pass })}
                    className="w-full flex items-center justify-between text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 transition-colors"
                  >
                    <span className="font-semibold text-gray-700">{d.role}</span>
                    <span className="text-gray-400">{d.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
