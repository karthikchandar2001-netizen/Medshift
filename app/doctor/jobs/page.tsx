'use client';

import { useState, useEffect } from 'react';
import {
  Stethoscope,
  Building2,
  Calendar,
  Clock,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  Filter,
  Flame,
  Utensils,
  MapPin,
  AlertCircle,
  Phone,
  X,
} from 'lucide-react';

interface Hospital {
  id: string;
  facilityName: string;
  facilityType: string;
  city: string;
  fullAddress: string;
  contactPerson: string;
  contactPhone: string;
  verificationStatus: string;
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
  hospital: Hospital;
  hasApplied: boolean;
  myApplicationStatus: string | null;
  timingCategory: string;
}

interface DoctorProfile {
  id: string;
  fullName: string;
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  nmcNumber: string;
}

interface MyApplicationItem {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  appliedAt: string;
  shift: {
    id: string;
    title: string;
    department: string;
    date: string;
    startTime: string;
    endTime: string;
    payRate: number;
    status: string;
    hospital: Hospital;
  };
}

export default function DoctorJobsPage() {
  const [activeView, setActiveView] = useState<'OPEN' | 'BOOKINGS'>('OPEN');
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [myApplications, setMyApplications] = useState<MyApplicationItem[]>([]);
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [claimingShiftId, setClaimingShiftId] = useState<string | null>(null);

  // Filters state
  const [cityFilter, setCityFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [timingFilter, setTimingFilter] = useState('ALL');
  const [minPayFilter, setMinPayFilter] = useState('');

  // Confirmation modal state
  const [modalShift, setModalShift] = useState<Shift | null>(null);
  const [bookingSuccessModal, setBookingSuccessModal] = useState<any | null>(null);

  const fetchShifts = async (overrideReset = false) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (!overrideReset) {
        if (cityFilter) params.append('city', cityFilter);
        if (dateFilter) params.append('date', dateFilter);
        if (deptFilter && deptFilter !== 'ALL') params.append('department', deptFilter);
        if (timingFilter && timingFilter !== 'ALL') params.append('timing', timingFilter);
        if (minPayFilter) params.append('minPay', minPayFilter);
      }

      const res = await fetch(`/api/doctor/shifts?${params.toString()}`);
      if (res.status === 403) {
        window.location.href = '/auth/login';
        return;
      }
      const data = await res.json();
      setShifts(data.shifts || []);
      setMyApplications(data.myApplications || []);
      setDoctor(data.doctor);
    } catch (err) {
      console.error('Error fetching doctor shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, [deptFilter, timingFilter, dateFilter]);

  const resetFilters = () => {
    setCityFilter('');
    setDateFilter('');
    setDeptFilter('ALL');
    setTimingFilter('ALL');
    setMinPayFilter('');
    fetchShifts(true);
  };

  const handleClaimShift = async (shift: Shift) => {
    if (!doctor) {
      window.location.href = '/auth/login';
      return;
    }

    if (doctor.verificationStatus !== 'VERIFIED') {
      alert(
        'Your doctor profile is currently PENDING_VERIFICATION. You can browse shifts, but only VERIFIED doctors can accept duties. Use the top switcher to approve Dr. Vikram in the Admin console or log in as Dr. Rohan.'
      );
      return;
    }

    try {
      setClaimingShiftId(shift.id);
      const res = await fetch('/api/doctor/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId: shift.id }),
      });

      const data = await res.json();
      if (res.ok) {
        setModalShift(null);
        setBookingSuccessModal({
          shiftTitle: shift.title,
          hospitalName: shift.hospital.facilityName,
          address: data.hospitalDetails.fullAddress,
          contactPerson: data.hospitalDetails.contactPerson,
          contactPhone: data.hospitalDetails.contactPhone,
          payout: data.hospitalDetails.payout,
        });
        await fetchShifts();
      } else {
        alert(data.error || 'Failed to claim shift');
      }
    } catch (err) {
      console.error('Claim shift error:', err);
    } finally {
      setClaimingShiftId(null);
    }
  };

  const isVerifiedDoctor = doctor?.verificationStatus === 'VERIFIED';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold mb-2 border border-teal-200">
            <Stethoscope className="w-4 h-4 text-teal-600" />
            <span>MBBS Locum Board</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Verified Hospital Duties & Shifts
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse duties from verified healthcare institutions with guaranteed payouts in ₹ INR
          </p>
        </div>

        {doctor && (
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div>
              <div className="text-xs font-bold text-slate-900">{doctor.fullName}</div>
              <div className="text-[10px] text-slate-500">NMC: {doctor.nmcNumber}</div>
            </div>
            {isVerifiedDoctor ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Pending Verification
              </span>
            )}
          </div>
        )}
      </div>

      {/* Pending Doctor Verification Warning (only show if logged in as unverified doctor) */}
      {doctor && !isVerifiedDoctor && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-sm flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-amber-950">Doctor Credentials Review Required to Claim</div>
            <p className="text-xs text-amber-800 mt-1">
              Your profile is currently <code className="bg-amber-200/70 px-1 py-0.5 rounded font-bold">PENDING_VERIFICATION</code>.
              You can explore shifts and set alerts freely. To claim shifts, switch to the <strong>Admin Console</strong> from the top bar to verify your NMC license,
              or switch to <strong>Dr. Rohan (Verified)</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Tabs for Open Shifts vs My Bookings */}
      {doctor && (
        <div className="flex items-center gap-2 border-b border-slate-200 mb-6">
          <button
            onClick={() => setActiveView('OPEN')}
            className={`pb-3 px-4 text-sm font-bold border-b-2 transition ${
              activeView === 'OPEN'
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Open Verified Shifts ({shifts.length})
          </button>
          <button
            onClick={() => setActiveView('BOOKINGS')}
            className={`pb-3 px-4 text-sm font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeView === 'BOOKINGS'
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>My Applications &amp; Bookings ({myApplications.length})</span>
          </button>
        </div>
      )}

      {activeView === 'BOOKINGS' ? (
        <div className="space-y-4">
          {myApplications.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400 text-sm">
              You haven&apos;t claimed any duties yet. Switch to Open Verified Shifts to claim your first shift.
            </div>
          ) : (
            myApplications.map((app) => (
              <div
                key={app.id}
                className={`bg-white rounded-2xl p-5 border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  app.status === 'ACCEPTED' ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{app.shift.title}</h3>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        app.status === 'ACCEPTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {app.status === 'ACCEPTED' ? 'CONFIRMED BOOKING' : app.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {app.shift.hospital.facilityName} • {app.shift.hospital.city} •{' '}
                    {new Date(app.shift.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} (
                    {app.shift.startTime} - {app.shift.endTime})
                  </div>
                  {app.status === 'ACCEPTED' && (
                    <div className="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                      <div>
                        <span className="font-bold">Reporting Address:</span> {app.shift.hospital.fullAddress}
                      </div>
                      <div className="flex items-center gap-1.5 font-bold text-teal-800">
                        <Phone className="w-3.5 h-3.5" />
                        <span>
                          Verified Contact: {app.shift.hospital.contactPerson} ({app.shift.hospital.contactPhone})
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-lg font-extrabold text-teal-700">₹{app.shift.payRate.toLocaleString('en-IN')}</div>
                  <div className="text-[10px] text-slate-500">Fixed Payout</div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <>
      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-slate-500">
            <Filter className="w-4 h-4 text-teal-600" />
            <span>Filter Hospital Duties</span>
          </div>
          <button
            onClick={resetFilters}
            className="text-xs font-semibold text-teal-600 hover:text-teal-800 transition"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* City Search */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">City / Locality</label>
            <input
              type="text"
              placeholder="e.g. Bengaluru"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchShifts()}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900"
            />
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Shift Date</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900"
            />
          </div>

          {/* Department */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Department</label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
            >
              <option value="ALL">All Departments</option>
              <option value="CASUALTY_ER">Casualty / ER</option>
              <option value="GENERAL_OPD">General OPD</option>
              <option value="ICU">ICU / Critical Care</option>
              <option value="WARD">In-patient Ward</option>
            </select>
          </div>

          {/* Shift Timing */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Shift Timing</label>
            <select
              value={timingFilter}
              onChange={(e) => setTimingFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
            >
              <option value="ALL">All Timings</option>
              <option value="MORNING">Morning (06:00 - 12:00)</option>
              <option value="EVENING">Evening (12:00 - 18:00)</option>
              <option value="NIGHT">Night (18:00 - 08:00)</option>
              <option value="24HR">24-Hour Duty</option>
            </select>
          </div>

          {/* Minimum Pay */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Min Pay (₹ / shift)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="e.g. 3000"
                value={minPayFilter}
                onChange={(e) => setMinPayFilter(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchShifts()}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 text-slate-900"
              />
              <button
                onClick={() => fetchShifts()}
                className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Shifts Feed */}
      {loading ? (
        <div className="p-16 text-center text-slate-400">Loading available shifts...</div>
      ) : shifts.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-slate-200">
          <Stethoscope className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No shifts match your filter</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Try adjusting your search criteria or create a custom &quot;Notify Me&quot; alert to be notified as soon as a hospital posts matching duties.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shifts.map((shift) => (
            <div
              key={shift.id}
              className={`bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                shift.isUrgent ? 'border-rose-200 ring-1 ring-rose-100' : 'border-slate-200'
              }`}
            >
              <div>
                {/* Top badges: Hospital & Verified Facility Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-teal-600" />
                    <span className="font-bold text-xs text-slate-800 truncate max-w-[160px]">
                      {shift.hospital.facilityName}
                    </span>
                  </div>

                  {/* Emerald Green "Verified Facility" Badge */}
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Verified Facility
                  </span>
                </div>

                {/* Shift Title & Department */}
                <h3 className="text-base font-bold text-slate-900 leading-snug mb-1">
                  {shift.title}
                </h3>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                    {shift.department.replace('_', ' ')}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 text-[10px] font-semibold">
                    {shift.timingCategory}
                  </span>
                  {shift.isUrgent && (
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold flex items-center gap-0.5">
                      <Flame className="w-3 h-3" /> Urgent
                    </span>
                  )}
                </div>

                {/* Duty Details */}
                <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {new Date(shift.date).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{shift.startTime} - {shift.endTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{shift.hospital.city}</span>
                  </div>
                  {shift.mealsAccommodation && (
                    <div className="flex items-center gap-2 text-teal-700 font-medium">
                      <Utensils className="w-3.5 h-3.5 text-teal-600" />
                      <span>Duty meals & room provided</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Card: Pay & 1-Click Action */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-teal-700">
                    ₹{shift.payRate.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-500">Fixed Shift Payout</div>
                </div>

                {shift.hasApplied ? (
                  <span className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
                    Applied ({shift.myApplicationStatus})
                  </span>
                ) : doctor && !isVerifiedDoctor ? (
                  <button
                    disabled
                    title="Only verified doctors can claim shifts"
                    className="px-3.5 py-2 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl text-xs font-bold cursor-not-allowed"
                  >
                    Verify NMC to Claim
                  </button>
                ) : (
                  <button
                    onClick={() => setModalShift(shift)}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
                  >
                    <span>Accept / Claim</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}

      {/* 1-Click Accept Confirmation Modal */}
      {modalShift && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <h3 className="font-extrabold text-slate-900 text-base">Confirm Shift Claim</h3>
              </div>
              <button
                onClick={() => setModalShift(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs mb-6">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">{modalShift.title}</div>
                <div className="text-slate-600">Hospital: {modalShift.hospital.facilityName}</div>
                <div className="text-slate-600">City / Location: {modalShift.hospital.city}</div>
                <div className="text-teal-700 font-bold mt-1 text-sm">
                  Payout: ₹{modalShift.payRate.toLocaleString('en-IN')}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <div className="font-bold flex items-center gap-1 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Verified Hospital Guarantee:
                </div>
                <div>
                  Upon clicking confirm, your verified NMC ID will be transmitted to the facility medical superintendent.
                  The full address and hospital contact number will be confirmed.
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setModalShift(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleClaimShift(modalShift)}
                disabled={claimingShiftId !== null}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{claimingShiftId ? 'Submitting...' : 'Confirm Claim Offer'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Booking & Contact Reveal Modal */}
      {bookingSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-emerald-200">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-extrabold text-slate-900 text-center mb-1">
              Duty Claim Recorded!
            </h3>
            <p className="text-xs text-slate-500 text-center mb-6">
              The hospital facility has received your application with verified NMC credentials.
            </p>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2 mb-6">
              <div>
                <span className="font-semibold text-slate-500">Facility:</span>{' '}
                <span className="font-bold text-slate-900">{bookingSuccessModal.hospitalName}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Exact Address:</span>{' '}
                <span className="text-slate-800 font-medium">{bookingSuccessModal.address}</span>
              </div>
              <div className="flex items-center gap-1.5 text-teal-700 font-bold">
                <Phone className="w-3.5 h-3.5" />
                <span>Contact: {bookingSuccessModal.contactPerson} ({bookingSuccessModal.contactPhone})</span>
              </div>
              <div className="text-emerald-700 font-extrabold text-sm pt-1 border-t border-slate-200">
                Shift Payout: ₹{bookingSuccessModal.payout.toLocaleString('en-IN')}
              </div>
            </div>

            <button
              onClick={() => setBookingSuccessModal(null)}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              Done & Return to Jobs
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
