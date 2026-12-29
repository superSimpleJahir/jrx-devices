'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' };

const FIELDS = [
  { name: 'currentPassword', label: 'বর্তমান পাসওয়ার্ড (Current)', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'নতুন পাসওয়ার্ড (New)', autoComplete: 'new-password', minLength: 8 },
  { name: 'confirmPassword', label: 'নতুন পাসওয়ার্ড আবার লিখুন (Confirm)', autoComplete: 'new-password', minLength: 8 },
];

export default function ChangePasswordPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (form.newPassword !== form.confirmPassword) {
      setError('নতুন পাসওয়ার্ড দুটি মিলছে না।');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'পাসওয়ার্ড পরিবর্তন করা যায়নি।');
        return;
      }
      setForm(EMPTY_FORM);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError('সার্ভারের সাথে কানেক্ট করা যাচ্ছে না। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <KeyRound className="h-6 w-6 text-indigo-400" />
          পাসওয়ার্ড পরিবর্তন
        </h1>
        <p className="text-xs text-zinc-400 mt-1">নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে</p>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-3 p-4 text-sm text-red-200 border border-red-900/50 bg-red-950/30 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div role="status" className="flex items-center gap-3 p-4 text-sm text-emerald-200 border border-emerald-900/50 bg-emerald-950/30 rounded-lg">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>পাসওয়ার্ড পরিবর্তন হয়েছে। পরের বার নতুন পাসওয়ার্ড দিয়ে লগইন করুন।</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 p-6 rounded-xl border border-zinc-800 bg-zinc-900/40">
        {FIELDS.map(({ name, label, ...inputProps }) => (
          <div key={name}>
            <label htmlFor={name} className="block text-xs font-semibold text-zinc-400 mb-2">
              {label}
            </label>
            <input
              id={name}
              name={name}
              type={showPasswords ? 'text' : 'password'}
              required
              disabled={submitting}
              value={form[name]}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-950/60 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-200 disabled:opacity-50"
              {...inputProps}
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() => setShowPasswords(!showPasswords)}
          className="flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200"
        >
          {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {showPasswords ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold transition duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {submitting ? 'সেভ হচ্ছে...' : 'পাসওয়ার্ড পরিবর্তন করুন'}
        </button>
      </form>
    </div>
  );
}
