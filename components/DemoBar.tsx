'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Stethoscope, Building, Users } from 'lucide-react';

export default function DemoBar() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const switchAccount = async (email: string, password = 'password123', redirectUrl = '/') => {
    try {
      setLoadingRole(email);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        window.location.href = redirectUrl;
      }
    } catch (err) {
      console.error('Quick switch failed:', err);
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-slate-300">
          <Users className="w-3.5 h-3.5 text-teal-400" />
          <span>Interactive Demo Switcher:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => switchAccount('admin@medshift.org', 'admin123', '/admin')}
            disabled={loadingRole !== null}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-teal-900/60 text-slate-200 border border-slate-700 transition flex items-center gap-1 text-[11px]"
          >
            <Shield className="w-3 h-3 text-amber-400" />
            <span>Admin</span>
          </button>

          <button
            onClick={() => switchAccount('apollo@care.org', 'password123', '/hospital/dashboard')}
            disabled={loadingRole !== null}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-teal-900/60 text-emerald-300 border border-slate-700 transition flex items-center gap-1 text-[11px]"
          >
            <Building className="w-3 h-3 text-emerald-400" />
            <span>Apollo (Verified Hosp)</span>
          </button>

          <button
            onClick={() => switchAccount('lifeline@care.org', 'password123', '/hospital/dashboard')}
            disabled={loadingRole !== null}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-900/60 text-amber-300 border border-slate-700 transition flex items-center gap-1 text-[11px]"
          >
            <Building className="w-3 h-3 text-amber-400" />
            <span>LifeLine (Pending Hosp)</span>
          </button>

          <button
            onClick={() => switchAccount('doctor.rohan@gmail.com', 'doctor123', '/doctor/jobs')}
            disabled={loadingRole !== null}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-teal-900/60 text-teal-300 border border-slate-700 transition flex items-center gap-1 text-[11px]"
          >
            <Stethoscope className="w-3 h-3 text-teal-400" />
            <span>Dr. Rohan (Verified Doctor)</span>
          </button>

          <button
            onClick={() => switchAccount('doctor.vikram@gmail.com', 'doctor123', '/doctor/jobs')}
            disabled={loadingRole !== null}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-900/60 text-amber-300 border border-slate-700 transition flex items-center gap-1 text-[11px]"
          >
            <Stethoscope className="w-3 h-3 text-amber-400" />
            <span>Dr. Vikram (Pending Doctor)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
