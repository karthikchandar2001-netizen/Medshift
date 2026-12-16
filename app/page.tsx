import Link from 'next/link';
import {
  ShieldCheck,
  Stethoscope,
  Building2,
  Clock,
  BellRing,
  IndianRupee,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/50 via-white to-slate-50 py-16 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100 text-teal-800 text-xs font-semibold mb-6 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>NMC & Clinical Establishment Verified Marketplace</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
              Verified Locum Shifts for <span className="text-teal-600">MBBS Doctors</span> & Hospitals
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed mb-8 font-normal">
              Preparing for NEET-PG or INI-CET? Pick up verified, high-yield hospital duties on your schedule
              with guaranteed payouts in ₹ INR, zero middlemen, and legitimate NMC council verification.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link
                href="/doctor/jobs"
                className="w-full sm:w-auto px-8 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition"
              >
                <Stethoscope className="w-5 h-5" />
                <span>Explore Open Duties</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <Link
                href="/hospital/dashboard"
                className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 shadow-sm flex items-center justify-center gap-2 transition"
              >
                <Building2 className="w-5 h-5 text-teal-600" />
                <span>Post Hospital Duty</span>
              </Link>
            </div>

            {/* Trust Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left pt-8 border-t border-slate-200">
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="text-2xl font-bold text-slate-900">100%</div>
                <div className="text-xs text-slate-500 font-medium">Verified Facilities</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="text-2xl font-bold text-teal-600">₹3k - ₹9k</div>
                <div className="text-xs text-slate-500 font-medium">Daily Shift Payout</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="text-2xl font-bold text-slate-900">Instant</div>
                <div className="text-xs text-slate-500 font-medium">Custom Shift Alerts</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <div className="text-2xl font-bold text-emerald-600">NMC ID</div>
                <div className="text-xs text-slate-500 font-medium">Vetted Doctors</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Workflow Pillars */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-teal-600 mb-2">Designed for Indian Healthcare</h2>
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Solving the Temporary Duty Dilemma for MBBS Doctors
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 hover:border-teal-300 transition shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Dual Legitimacy Verification</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Hospitals verify via Clinical Establishment Act IDs. Doctors verify via State Medical Council / NMC numbers.
                Zero fake listings or unauthorized shifts.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 hover:border-teal-300 transition shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6">
                <BellRing className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Automated &quot;Notify Me&quot; Engine</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Set multi-rule filters: weekends only while studying for NEET-PG, minimum pay thresholds (e.g. &ge; ₹4,000), or Casualty/ICU
                preferences. Get instant matching alerts.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 hover:border-teal-300 transition shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">1-Click Booking & Contact Reveal</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Claim shifts in one click. Once the hospital confirms booking, direct hospital address, medical superintendent contact, and payout details
                are securely revealed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Test Roles Box */}
      <section className="py-12 bg-slate-100 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  Pre-Configured Test Accounts for Instant Verification
                </h3>
                <p className="text-sm text-slate-600">
                  Click any role from the top black banner or log in with these pre-seeded test credentials:
                </p>
              </div>
              <Link
                href="/auth/login"
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition"
              >
                Go to Login Page
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Admin Verification Panel
                </div>
                <div className="text-slate-600">Email: <code className="bg-white px-1.5 py-0.5 rounded border">admin@medshift.org</code></div>
                <div className="text-slate-600">Pass: <code className="bg-white px-1.5 py-0.5 rounded border">admin123</code></div>
                <div className="text-[11px] text-teal-700 mt-2 font-medium">Verify or reject pending hospitals/doctors</div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Verified Hospital (Vardaan Clinic)
                </div>
                <div className="text-slate-600">Email: <code className="bg-white px-1.5 py-0.5 rounded border">vardaan@care.org</code></div>
                <div className="text-slate-600">Pass: <code className="bg-white px-1.5 py-0.5 rounded border">password123</code></div>
                <div className="text-[11px] text-emerald-700 mt-2 font-medium">Post duties &amp; confirm doctor bookings</div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-500" />
                  Verified Doctor (Dr. Rohan Mehta)
                </div>
                <div className="text-slate-600">Email: <code className="bg-white px-1.5 py-0.5 rounded border">doctor.rohan@gmail.com</code></div>
                <div className="text-slate-600">Pass: <code className="bg-white px-1.5 py-0.5 rounded border">doctor123</code></div>
                <div className="text-[11px] text-teal-700 mt-2 font-medium">Claim shifts & manage custom alert rules</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
