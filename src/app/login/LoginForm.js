'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, Eye, EyeOff, AlertCircle, Smartphone } from 'lucide-react';

export default function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('ইউজারনেম এবং পাসওয়ার্ড উভয়ই আবশ্যক');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'লগইন ব্যর্থ হয়েছে। তথ্য যাচাই করুন।');
        setLoading(false);
        return;
      }

      // Pre-fetch and redirect to dashboard
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('সার্ভারের সাথে কানেক্ট করা যাচ্ছে না। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-md p-6 sm:p-8 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 backdrop-blur-xl shadow-2xl shadow-indigo-500/10">
      {/* Decorative colored glow spheres */}
      <div className="absolute -top-12 -left-12 -z-10 h-32 w-32 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="absolute -bottom-12 -right-12 -z-10 h-32 w-32 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header section with brand logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md shadow-indigo-500/25 mb-4 transform hover:rotate-6 transition-transform duration-300">
          <Smartphone className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          JRX <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Devices</span>
        </h1>
        <p className="text-sm text-center text-zinc-400 mt-2">ফোন সেলস ইআরপি ও অর্ডার ম্যানেজমেন্ট সিস্টেম</p>
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 mb-6 text-sm text-red-200 border border-red-900/50 bg-red-950/30 rounded-lg animate-shake">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Login form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            ইউজারনেম (Username)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
              <User className="h-5 w-5" />
            </span>
            <input
              type="text"
              required
              disabled={loading}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900/50 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200 disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            পাসওয়ার্ড (Password)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
              <Lock className="h-5 w-5" />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-12 py-3 rounded-lg border border-zinc-800 bg-zinc-900/50 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200 disabled:opacity-50"
            />
            <button
              type="button"
              tabIndex="-1"
              disabled={loading}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 focus:outline-none"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg hover:shadow-indigo-500/25 transition duration-300 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'লগইন করুন'
          )}
        </button>
      </form>
    </div>
  );
}
