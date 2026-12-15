'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Building2,
  Stethoscope,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

interface Hospital {
  id: string;
  facilityName: string;
  facilityType: string;
  city: string;
  fullAddress: string;
  contactPerson: string;
  contactPhone: string;
  licenseId: string;
  documentUrl?: string;
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
  user: { email: string };
  _count: { shifts: number };
}

interface Doctor {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  nmcNumber: string;
  graduationYear: number;
  licenseUrl?: string;
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
  user: { email: string };
  _count: { applications: number; bookedShifts: number };
}

export default function AdminVerificationPanel() {
  const [activeTab, setActiveTab] = useState<'HOSPITALS' | 'DOCTORS'>('HOSPITALS');
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/verifications');
      if (res.status === 403) {
        window.location.href = '/auth/login';
        return;
      }
      const data = await res.json();
      setHospitals(data.hospitals || []);
      setDoctors(data.doctors || []);
      setStats(data.stats || {});
    } catch (err) {
      console.error('Failed to load admin verifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleVerify = async (type: 'HOSPITAL' | 'DOCTOR', id: string, status: 'VERIFIED' | 'REJECTED') => {
    try {
      setActionLoadingId(id);
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id, status }),
      });

      const data = await res.json();
      if (res.ok) {
        setFeedback(`Successfully marked ${type} as ${status}. Notification dispatched.`);
        setTimeout(() => setFeedback(null), 4000);
        await fetchVerifications();
      } else {
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error('Verify error:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold mb-2 border border-teal-200">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>MedShift Board Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Medical Verification & Credentials Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review and approve State Council NMC IDs & Clinical Establishment licenses
          </p>
        </div>

        <button
          onClick={fetchVerifications}
          className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 shadow-sm transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Records</span>
        </button>
      </div>

      {feedback && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Metrics Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Pending Hospitals</span>
              <Building2 className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.pendingHospitals}</div>
            <div className="text-[11px] text-amber-600 mt-1 font-medium">Awaiting License Verification</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Pending Doctors</span>
              <Stethoscope className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.pendingDoctors}</div>
            <div className="text-[11px] text-amber-600 mt-1 font-medium">Awaiting NMC Verification</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Active Verified Facilities</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-600">{stats.verifiedHospitals}</div>
            <div className="text-[11px] text-slate-500 mt-1">Authorized to post shifts</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Verified Doctors</span>
              <ShieldCheck className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-extrabold text-teal-600">{stats.verifiedDoctors}</div>
            <div className="text-[11px] text-slate-500 mt-1">Ready for locum duties</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 mb-6">
        <button
          onClick={() => setActiveTab('HOSPITALS')}
          className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'HOSPITALS'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Hospitals & Clinics ({hospitals.length})</span>
          {stats?.pendingHospitals > 0 && (
            <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-extrabold">
              {stats.pendingHospitals} pending
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('DOCTORS')}
          className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'DOCTORS'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>MBBS Doctors ({doctors.length})</span>
          {stats?.pendingDoctors > 0 && (
            <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-extrabold">
              {stats.pendingDoctors} pending
            </span>
          )}
        </button>
      </div>

      {/* List Table / Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading verifications...</div>
      ) : activeTab === 'HOSPITALS' ? (
        <div className="space-y-4">
          {hospitals.map((hosp) => (
            <div
              key={hosp.id}
              className={`bg-white rounded-2xl p-5 sm:p-6 border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition ${
                hosp.verificationStatus === 'PENDING_VERIFICATION'
                  ? 'border-amber-300 ring-2 ring-amber-100'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{hosp.facilityName}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700">
                    {hosp.facilityType.replace('_', ' ')}
                  </span>
                  {hosp.verificationStatus === 'VERIFIED' ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Verified
                    </span>
                  ) : hosp.verificationStatus === 'REJECTED' ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold border border-rose-200">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold border border-amber-300">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      Pending Approval
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  <span>📍 {hosp.fullAddress}</span>
                  <span>👤 {hosp.contactPerson} ({hosp.contactPhone})</span>
                  <span>📧 {hosp.user.email}</span>
                </div>

                <div className="text-xs text-slate-700 flex items-center gap-3 pt-1">
                  <span className="bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-slate-800">
                    License: {hosp.licenseId}
                  </span>
                  {hosp.documentUrl && (
                    <span className="text-teal-600 font-medium flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {hosp.documentUrl}
                    </span>
                  )}
                  <span className="text-slate-400">({hosp._count.shifts} shifts posted)</span>
                </div>
              </div>

              {/* 1-Click Action Buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                {hosp.verificationStatus !== 'VERIFIED' && (
                  <button
                    onClick={() => handleVerify('HOSPITAL', hosp.id, 'VERIFIED')}
                    disabled={actionLoadingId === hosp.id}
                    className="flex-1 md:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve (Verify)</span>
                  </button>
                )}

                {hosp.verificationStatus !== 'REJECTED' && (
                  <button
                    onClick={() => handleVerify('HOSPITAL', hosp.id, 'REJECTED')}
                    disabled={actionLoadingId === hosp.id}
                    className="flex-1 md:flex-initial px-4 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className={`bg-white rounded-2xl p-5 sm:p-6 border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition ${
                doc.verificationStatus === 'PENDING_VERIFICATION'
                  ? 'border-amber-300 ring-2 ring-amber-100'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{doc.fullName}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-teal-50 text-teal-800">
                    MBBS ({doc.graduationYear})
                  </span>
                  {doc.verificationStatus === 'VERIFIED' ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Verified
                    </span>
                  ) : doc.verificationStatus === 'REJECTED' ? (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold border border-rose-200">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold border border-amber-300">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      Pending Approval
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  <span>📍 {doc.city}</span>
                  <span>📞 {doc.phone}</span>
                  <span>📧 {doc.user.email}</span>
                </div>

                <div className="text-xs text-slate-700 flex items-center gap-3 pt-1">
                  <span className="bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-slate-800">
                    NMC Number: {doc.nmcNumber}
                  </span>
                  {doc.licenseUrl && (
                    <span className="text-teal-600 font-medium flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {doc.licenseUrl}
                    </span>
                  )}
                  <span className="text-slate-400">
                    ({doc._count.applications} applications, {doc._count.bookedShifts} completed)
                  </span>
                </div>
              </div>

              {/* 1-Click Action Buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                {doc.verificationStatus !== 'VERIFIED' && (
                  <button
                    onClick={() => handleVerify('DOCTOR', doc.id, 'VERIFIED')}
                    disabled={actionLoadingId === doc.id}
                    className="flex-1 md:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve (Verify)</span>
                  </button>
                )}

                {doc.verificationStatus !== 'REJECTED' && (
                  <button
                    onClick={() => handleVerify('DOCTOR', doc.id, 'REJECTED')}
                    disabled={actionLoadingId === doc.id}
                    className="flex-1 md:flex-initial px-4 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
