'use client';

import { useState, useEffect } from 'react';
import {
  Sliders,
  PlusCircle,
  Bell,
  Trash2,
  CheckCircle2,
  IndianRupee,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Send,
  Building,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

interface AlertPreference {
  id: string;
  preferredCity?: string | null;
  minPayRate?: number | null;
  shiftType?: string | null;
  daysOfWeek?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  department?: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function DoctorAlertsPage() {
  const [alerts, setAlerts] = useState<AlertPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    preferredCity: 'Bengaluru',
    minPayRate: '4000',
    shiftType: 'NIGHT',
    daysOfWeek: 'WEEKENDS',
    startDate: '',
    endDate: '',
    department: 'ALL',
  });

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/doctor/alerts');
      if (res.status === 403) {
        window.location.href = '/auth/login';
        return;
      }
      const data = await res.json();
      setAlerts(data.alerts || []);
    } catch (err) {
      console.error('Fetch alerts error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch('/api/doctor/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSuccessBanner('New alert rule activated! Matching shifts will appear in your in-app notification bell and simulated SMS/WhatsApp demo banner.');
        setTimeout(() => setSuccessBanner(null), 5000);
        await fetchAlerts();
      } else {
        alert('Failed to save alert rule');
      }
    } catch (err) {
      console.error('Create alert error:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      await fetch(`/api/doctor/alerts?id=${id}`, { method: 'DELETE' });
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error('Delete alert error:', err);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      await fetch('/api/doctor/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !currentStatus }),
      });
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isActive: !currentStatus } : a))
      );
    } catch (err) {
      console.error('Toggle error:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold mb-2 border border-teal-200">
          <Bell className="w-4 h-4 text-teal-600" />
          <span>Real-Time Matching Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Job Alerts & &quot;Notify Me&quot; Preferences
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Studying for NEET-PG or INI-CET? Define custom availability rules (e.g., weekends only, minimum ₹4,000/shift, Night duties).
          Whenever a verified hospital posts matching shifts, MedShift creates in-app notifications and displays a{' '}
          <span className="font-semibold text-slate-800">Demo Simulated SMS/WhatsApp Alert</span> banner.
        </p>
      </div>

      {successBanner && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-medium flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Column: Create New Alert Rule */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <PlusCircle className="w-5 h-5 text-teal-600" />
              <h2 className="text-base font-bold text-slate-900">Create New Duty Alert</h2>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred City / Locality
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={formData.preferredCity}
                    onChange={(e) => setFormData({ ...formData, preferredCity: e.target.value })}
                    placeholder="e.g. Bengaluru, Whitefield"
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Availability / Days of Week
                </label>
                <select
                  value={formData.daysOfWeek}
                  onChange={(e) => setFormData({ ...formData, daysOfWeek: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
                >
                  <option value="ALL">Any Day of the Week</option>
                  <option value="WEEKENDS">Weekends Only (Sat & Sun - Ideal for PG prep)</option>
                  <option value="WEEKDAYS">Weekdays Only (Mon - Fri)</option>
                  <option value="SAT,SUN">Saturday & Sunday Specifically</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Specific Date Range (Optional)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[10px] text-slate-500 mb-0.5">From</span>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 mb-0.5">To</span>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred Shift Timing
                </label>
                <select
                  value={formData.shiftType}
                  onChange={(e) => setFormData({ ...formData, shiftType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
                >
                  <option value="ALL">Any Shift Timing</option>
                  <option value="DAY">Day Shift (Morning / Evening)</option>
                  <option value="NIGHT">Night Shift (18:00 - 08:00)</option>
                  <option value="MORNING">Morning Shift (06:00 - 12:00)</option>
                  <option value="EVENING">Evening Shift (12:00 - 18:00)</option>
                  <option value="24HR">24-Hour Locum</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Minimum Payout Threshold (₹ / shift)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-bold">
                    ₹
                  </div>
                  <input
                    type="number"
                    step="500"
                    min="1000"
                    value={formData.minPayRate}
                    onChange={(e) => setFormData({ ...formData, minPayRate: e.target.value })}
                    placeholder="4000"
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department (Optional)
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
                >
                  <option value="ALL">All Clinical Departments</option>
                  <option value="CASUALTY_ER">Casualty / ER</option>
                  <option value="GENERAL_OPD">General OPD</option>
                  <option value="ICU">ICU / Critical Care</option>
                  <option value="WARD">In-patient Ward</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm shadow-md shadow-teal-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {creating ? 'Saving Rule...' : 'Save & Activate Alert Rule'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Active Alert Rules */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-teal-600" />
              <span>Your Active Alert Rules ({alerts.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400">Loading your alerts...</div>
          ) : alerts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400">
              No alert rules created yet. Configure your preferences on the left to never miss a high-yield locum duty.
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`bg-white rounded-2xl p-5 border shadow-sm transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    alert.isActive ? 'border-teal-200 ring-1 ring-teal-50' : 'border-slate-200 opacity-60'
                  }`}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {alert.preferredCity || 'Any City'} • {alert.shiftType || 'Any Time'}
                      </span>
                      {alert.isActive ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                          PAUSED
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                      {alert.minPayRate && (
                        <span className="bg-teal-50 text-teal-800 px-2 py-0.5 rounded font-semibold">
                          &ge; ₹{alert.minPayRate.toLocaleString('en-IN')}/shift
                        </span>
                      )}
                      {alert.daysOfWeek && (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          📅 {alert.daysOfWeek}
                        </span>
                      )}
                      {(alert.startDate || alert.endDate) && (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          🗓 {alert.startDate ? new Date(alert.startDate).toLocaleDateString('en-IN') : 'Any'} &rarr;{' '}
                          {alert.endDate ? new Date(alert.endDate).toLocaleDateString('en-IN') : 'Any'}
                        </span>
                      )}
                      {alert.department && (
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          🏥 {alert.department}
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] text-slate-400">
                      Created on {new Date(alert.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleToggleActive(alert.id, alert.isActive)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                      title={alert.isActive ? 'Pause Alert' : 'Resume Alert'}
                    >
                      {alert.isActive ? 'Pause' : 'Activate'}
                    </button>

                    <button
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                      title="Delete Alert"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Explanation Box of Automated Matching Engine */}
          <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center gap-2 mb-2 text-teal-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>How the Automated Matching Engine Works</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              When any verified hospital posts a new shift, MedShift runs a database-level matching evaluation against your active rules.
              If the shift matches your city, schedule, and minimum pay threshold:
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                <span>The notification bell in the top navigation updates with an unread badge.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>
                  A <strong>Demo Feature</strong> simulated SMS &amp; WhatsApp banner previews the alert in-app (no external SMS is sent).
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                <span>1-click claim reserves your duty before it is booked by other candidates.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
