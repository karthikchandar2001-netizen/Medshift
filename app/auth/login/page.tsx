'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Stethoscope, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please check credentials.');
      }

      // Role based routing
      if (data.user.role === 'ADMIN') {
        window.location.href = '/admin';
      } else if (data.user.role === 'HOSPITAL') {
        window.location.href = '/hospital/dashboard';
      } else {
        window.location.href = '/doctor/jobs';
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillQuick = (eMail: string, pWord: string) => {
    setEmail(eMail);
    setPassword(pWord);
    setError(null);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center text-white shadow-md mb-4">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Sign in to <span className="text-teal-600">MedShift</span>
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Access verified locum shifts, manage hospital duties, or verify credentials
          </p>
        </div>

        {/* Quick Demo Pre-fill Pills */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-xs">
          <div className="font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            1-Click Quick Demo Accounts:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillQuick('doctor.rohan@gmail.com', 'doctor123')}
              className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-left hover:bg-teal-100 transition"
            >
              <div className="font-bold">Dr. Rohan (Verified)</div>
              <div className="text-[10px] text-teal-600">MBBS Doctor</div>
            </button>
            <button
              type="button"
              onClick={() => fillQuick('doctor.vikram@gmail.com', 'doctor123')}
              className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-left hover:bg-amber-100 transition"
            >
              <div className="font-bold">Dr. Vikram (Pending)</div>
              <div className="text-[10px] text-amber-600">Test Verification</div>
            </button>
            <button
              type="button"
              onClick={() => fillQuick('vardaan@care.org', 'password123')}
              className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-left hover:bg-emerald-100 transition"
            >
              <div className="font-bold">Vardaan Clinic</div>
              <div className="text-[10px] text-emerald-600">Verified Hospital</div>
            </button>
            <button
              type="button"
              onClick={() => fillQuick('admin@medshift.org', 'admin123')}
              className="p-2 rounded-lg bg-slate-100 border border-slate-300 text-slate-800 text-left hover:bg-slate-200 transition"
            >
              <div className="font-bold">Admin Portal</div>
              <div className="text-[10px] text-slate-600">Full Verification</div>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@example.com"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-sm shadow-md shadow-teal-600/20 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-2 text-center text-xs text-slate-600 space-y-1">
            <div>
              New Doctor?{' '}
              <Link href="/auth/register/doctor" className="font-semibold text-teal-600 hover:underline">
                Register with NMC ID
              </Link>
            </div>
            <div>
              Hospital / Clinic Admin?{' '}
              <Link href="/auth/register/hospital" className="font-semibold text-teal-600 hover:underline">
                Register Medical Facility
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
