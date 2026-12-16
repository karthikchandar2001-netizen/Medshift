'use client';

import { useState, useEffect } from 'react';
import {
  Building2,
  PlusCircle,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Users,
  IndianRupee,
  AlertTriangle,
  Calendar,
  Utensils,
  Flame,
  FileCheck,
} from 'lucide-react';

interface HospitalProfile {
  id: string;
  facilityName: string;
  facilityType: string;
  city: string;
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  fullAddress: string;
  contactPerson: string;
  contactPhone: string;
}

interface Application {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  appliedAt: string;
  doctor: {
    id: string;
    fullName: string;
    phone: string;
    city: string;
    nmcNumber: string;
    graduationYear: number;
    verificationStatus: string;
  };
}

interface Shift {
  id: string;
  title: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  payRate: number;
  mealsAccommodation: boolean;
  isUrgent: boolean;
  status: 'OPEN' | 'FILLED' | 'CANCELLED';
  bookedDoctor?: {
    fullName: string;
    phone: string;
    nmcNumber: string;
  } | null;
  applications: Application[];
}

export default function HospitalDashboard() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmingDoctorId, setConfirmingDoctorId] = useState<string | null>(null);
  const [alertBanner, setAlertBanner] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    department: 'CASUALTY_ER',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '20:00',
    endTime: '08:00',
    payRate: '4500',
    mealsAccommodation: true,
    isUrgent: false,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/hospital/shifts');
      if (res.status === 403) {
        // Not a hospital or not logged in
        window.location.href = '/auth/login';
        return;
      }
      const data = await res.json();
      setHospital(data.hospital);
      setShifts(data.shifts || []);
    } catch (err) {
      console.error('Error loading hospital dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePostShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospital || hospital.verificationStatus !== 'VERIFIED') {
      alert('Your hospital registration is currently PENDING_VERIFICATION. You can only post shifts once approved by a MedShift demo admin.');
      return;
    }

    setSubmitting(true);
    setAlertBanner(null);

    try {
      const res = await fetch('/api/hospital/shifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setAlertBanner(data.message || 'Shift published successfully!');
        // Reset form to defaults
        setFormData({
          title: '',
          department: 'CASUALTY_ER',
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          startTime: '20:00',
          endTime: '08:00',
          payRate: '4500',
          mealsAccommodation: true,
          isUrgent: false,
        });
        await loadData();
      } else {
        alert(data.error || 'Failed to post shift');
      }
    } catch (err) {
      console.error('Post shift error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmBooking = async (shiftId: string, doctorId: string) => {
    try {
      setConfirmingDoctorId(doctorId);
      const res = await fetch('/api/hospital/confirm-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId, doctorId }),
      });

      const data = await res.json();
      if (res.ok) {
        setAlertBanner(data.message);
        await loadData();
      } else {
        alert(data.error || 'Failed to confirm booking');
      }
    } catch (err) {
      console.error('Confirm booking error:', err);
    } finally {
      setConfirmingDoctorId(null);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400">Loading Hospital Portal...</div>;
  }

  const isVerified = hospital?.verificationStatus === 'VERIFIED';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {hospital?.facilityName}
            </h1>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified Facility
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Pending Verification
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            {hospital?.facilityType.replace('_', ' ')} • {hospital?.city} • {hospital?.fullAddress}
          </p>
        </div>
      </div>

      {/* Verification Enforcement Warning */}
      {!isVerified && (
        <div className="mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-sm flex items-start gap-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-amber-950">Facility Verification Under Review</div>
            <p className="text-xs text-amber-800 mt-1">
              Your hospital registration is in <code className="bg-amber-200/70 px-1 py-0.5 rounded font-mono font-bold">PENDING_VERIFICATION</code> status.
              To test the full lifecycle, switch to the <strong>Admin Console</strong> using the top bar and click <strong>Approve (Verify)</strong>. Once verified,
              you will be unlocked to publish shifts immediately.
            </p>
          </div>
        </div>
      )}

      {/* Alert Banner / Engine match feedback */}
      {alertBanner && (
        <div className="mb-8 p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm flex items-center gap-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{alertBanner}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Column: Post Temporary Duty Form */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <PlusCircle className="w-5 h-5 text-teal-600" />
              <h2 className="text-lg font-bold text-slate-900">Post Temporary Duty Shift</h2>
            </div>

            <form onSubmit={handlePostShift} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Shift Title</label>
                <input
                  type="text"
                  required
                  disabled={!isVerified}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Duty Medical Officer - Night Shift"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    disabled={!isVerified}
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white disabled:bg-slate-100"
                  >
                    <option value="CASUALTY_ER">Casualty / ER</option>
                    <option value="GENERAL_OPD">General OPD</option>
                    <option value="ICU">ICU / Critical Care</option>
                    <option value="WARD">In-patient Ward</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duty Date</label>
                  <input
                    type="date"
                    required
                    disabled={!isVerified}
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    disabled={!isVerified}
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    disabled={!isVerified}
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pay Rate (in ₹ INR per shift)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-bold">
                    ₹
                  </div>
                  <input
                    type="number"
                    min="1000"
                    step="100"
                    required
                    disabled={!isVerified}
                    value={formData.payRate}
                    onChange={(e) => setFormData({ ...formData, payRate: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 text-slate-900 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    disabled={!isVerified}
                    checked={formData.mealsAccommodation}
                    onChange={(e) => setFormData({ ...formData, mealsAccommodation: e.target.checked })}
                    className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
                  />
                  <span>Duty Meals & Doctor Rest Room Provided</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    disabled={!isVerified}
                    checked={formData.isUrgent}
                    onChange={(e) => setFormData({ ...formData, isUrgent: e.target.checked })}
                    className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
                  />
                  <span className="text-rose-700 font-semibold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Mark as Emergency / Urgent Locum
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!isVerified || submitting}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm shadow-md shadow-teal-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Broadcasting Shift...' : 'Publish Shift & Notify Doctors'}
              </button>

              {!isVerified && (
                <div className="text-[11px] text-amber-700 text-center font-medium">
                  Posting disabled until facility verification is approved
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Right Column: Manage Posted Shifts & Applicants */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              <span>Posted Shifts & Applicants ({shifts.length})</span>
            </h2>
          </div>

          {shifts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400">
              No shifts posted yet. Use the form on the left to publish your first duty.
            </div>
          ) : (
            <div className="space-y-4">
              {shifts.map((shift) => (
                <div
                  key={shift.id}
                  className={`bg-white rounded-2xl p-5 border shadow-sm transition ${
                    shift.status === 'FILLED' ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-900 text-base">{shift.title}</h3>
                        {shift.isUrgent && (
                          <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <Flame className="w-3 h-3" /> URGENT
                          </span>
                        )}
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                            shift.status === 'FILLED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {shift.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        <span>📅 {new Date(shift.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                        <span>⏰ {shift.startTime} - {shift.endTime}</span>
                        <span>🏥 {shift.department}</span>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-lg font-extrabold text-teal-700">₹{shift.payRate.toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-slate-500">per shift</div>
                    </div>
                  </div>

                  {/* Booked Doctor Info (If Filled) */}
                  {shift.status === 'FILLED' && shift.bookedDoctor && (
                    <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <div>
                          <span className="font-bold">Booked Doctor:</span> {shift.bookedDoctor.fullName} (NMC: {shift.bookedDoctor.nmcNumber})
                          <div className="text-emerald-700">Phone: {shift.bookedDoctor.phone}</div>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">
                        CONFIRMED
                      </span>
                    </div>
                  )}

                  {/* Applicants List */}
                  {shift.status === 'OPEN' && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-teal-600" />
                        <span>Doctor Applicants ({shift.applications.length}):</span>
                      </div>

                      {shift.applications.length === 0 ? (
                        <div className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl">
                          Waiting for MBBS doctors to claim this shift. Matching doctors have been notified.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {shift.applications.map((app) => (
                            <div
                              key={app.id}
                              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-900 text-xs">{app.doctor.fullName}</span>
                                  {app.doctor.verificationStatus === 'VERIFIED' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                      Verified Profile
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                                      <Clock className="w-3 h-3 text-amber-600" />
                                      {app.doctor.verificationStatus}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  NMC: {app.doctor.nmcNumber} • Grad: {app.doctor.graduationYear} • City: {app.doctor.city}
                                </div>
                              </div>

                              <button
                                onClick={() => handleConfirmBooking(shift.id, app.doctor.id)}
                                disabled={
                                  confirmingDoctorId === app.doctor.id ||
                                  app.doctor.verificationStatus !== 'VERIFIED' ||
                                  app.status !== 'PENDING'
                                }
                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {app.doctor.verificationStatus !== 'VERIFIED'
                                    ? 'Unverified Doctor'
                                    : 'Confirm Booking'}
                                </span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
