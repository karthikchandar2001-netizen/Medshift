'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  ShieldCheck,
  Clock,
  Bell,
  LogOut,
  Stethoscope,
  Building2,
  Sliders,
  CheckCircle2,
  X,
  AlertTriangle,
  Menu,
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  role: 'DOCTOR' | 'HOSPITAL' | 'ADMIN';
  name?: string;
  verificationStatus?: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
}

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type: string;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showSimulatedSms, setShowSimulatedSms] = useState<Notification | null>(null);

  const fetchUserAndNotifications = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      setUser(data.user);

      if (data.user) {
        const notifRes = await fetch('/api/notifications');
        const notifData = await notifRes.json();
        setNotifications(notifData.notifications || []);
        setUnreadCount(notifData.unreadCount || 0);

        // Check if there is a fresh unread notification to trigger the simulation banner
        if (notifData.notifications && notifData.notifications.length > 0) {
          const latest = notifData.notifications[0];
          if (!latest.isRead) {
            setShowSimulatedSms(latest);
          }
        }
      }
    } catch (err) {
      console.error('Navbar load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserAndNotifications();
    const interval = setInterval(fetchUserAndNotifications, 12000);
    return () => clearInterval(interval);
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/auth/login');
  };

  const markAllRead = async () => {
    await fetch('/api/notifications', { method: 'PATCH' });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <>
      {/* Demo Feature: Simulated SMS / WhatsApp Dispatch Banner */}
      {showSimulatedSms && (
        <div className="bg-emerald-900 text-emerald-50 px-4 py-2.5 text-xs sm:text-sm font-medium shadow-md flex items-center justify-between gap-3 border-b border-emerald-700">
          <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
            <span className="bg-emerald-800 text-emerald-200 text-[11px] uppercase px-2 py-0.5 rounded font-bold tracking-wider shrink-0">
              Demo Feature: Simulated SMS &amp; WhatsApp Alert
            </span>
            <span className="font-semibold text-white">{showSimulatedSms.title}:</span>
            <span className="text-emerald-100">{showSimulatedSms.message}</span>
          </div>
          <button
            onClick={() => setShowSimulatedSms(null)}
            className="text-emerald-300 hover:text-white ml-2 p-1 rounded transition shrink-0"
            aria-label="Dismiss alert banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm group-hover:bg-teal-700 transition">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-teal-700 transition">
                  Med<span className="text-teal-600">Shift</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                  Verified MBBS Locum
                </span>
              </div>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {user?.role === 'DOCTOR' && (
                <>
                  <Link
                    href="/doctor/jobs"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                      pathname === '/doctor/jobs'
                        ? 'bg-teal-50 text-teal-700 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Find Shifts
                  </Link>
                  <Link
                    href="/doctor/alerts"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                      pathname === '/doctor/alerts'
                        ? 'bg-teal-50 text-teal-700 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Sliders className="w-4 h-4 text-teal-600" />
                    Job Alerts & Notify Me
                  </Link>
                </>
              )}

              {user?.role === 'HOSPITAL' && (
                <Link
                  href="/hospital/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                    pathname === '/hospital/dashboard'
                      ? 'bg-teal-50 text-teal-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-teal-600" />
                  Hospital Shift Portal
                </Link>
              )}

              {user?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                    pathname === '/admin'
                      ? 'bg-teal-50 text-teal-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  Verification Console
                </Link>
              )}
            </nav>

            {/* Right Side: Status Badge, Bell, User Profile / Auth */}
            <div className="flex items-center gap-3">
              {loading ? (
                <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-lg" />
              ) : user ? (
                <>
                  {/* Verification Badge */}
                  {user.role !== 'ADMIN' && (
                    <div className="hidden sm:flex items-center">
                      {user.verificationStatus === 'VERIFIED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Verified
                        </span>
                      ) : user.verificationStatus === 'REJECTED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          Action Required
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          Pending Review
                        </span>
                      )}
                    </div>
                  )}

                  {/* Notification Bell */}
                  <div className="relative">
                    <button
                      onClick={() => setShowBellDropdown(!showBellDropdown)}
                      className="p-2 text-slate-600 hover:text-teal-700 hover:bg-slate-100 rounded-lg relative transition"
                      aria-label="Notifications"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-teal-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    {/* Bell Dropdown */}
                    {showBellDropdown && (
                      <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                        <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900 text-sm">Notifications</span>
                            {unreadCount > 0 && (
                              <span className="bg-teal-100 text-teal-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                {unreadCount} new
                              </span>
                            )}
                          </div>
                          {unreadCount > 0 && (
                            <button
                              onClick={markAllRead}
                              className="text-xs text-teal-600 hover:text-teal-800 font-medium"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>

                        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                          {notifications.length === 0 ? (
                            <div className="p-6 text-center text-slate-400 text-xs">
                              No notifications yet. You will receive alerts when matching shifts are published.
                            </div>
                          ) : (
                            notifications.map((notif) => (
                              <div
                                key={notif.id}
                                className={`p-3 text-xs transition ${
                                  notif.isRead ? 'bg-white' : 'bg-teal-50/60 font-medium'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-1 mb-1">
                                  <span className="font-semibold text-slate-900">{notif.title}</span>
                                  <span className="text-[10px] text-slate-400">
                                    {new Date(notif.createdAt).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>
                                <p className="text-slate-600 leading-relaxed">{notif.message}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Profile & Logout */}
                  <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-bold text-slate-900 truncate max-w-[140px]">
                        {user.name || user.email}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        {user.role}
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Log Out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Mobile Menu Toggle */}
                  <button
                    onClick={() => setShowMobileMenu(!showMobileMenu)}
                    className="md:hidden p-2 text-slate-600 hover:text-teal-700 hover:bg-slate-100 rounded-lg transition"
                    aria-label="Toggle Menu"
                  >
                    {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:text-teal-700 transition"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/auth/register/doctor"
                    className="px-4 py-1.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition"
                  >
                    Join as Doctor
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {user && showMobileMenu && (
            <div className="md:hidden py-3 border-t border-slate-100 space-y-1">
              {user.role === 'DOCTOR' && (
                <>
                  <Link
                    href="/doctor/jobs"
                    onClick={() => setShowMobileMenu(false)}
                    className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                      pathname === '/doctor/jobs' ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Find Shifts
                  </Link>
                  <Link
                    href="/doctor/alerts"
                    onClick={() => setShowMobileMenu(false)}
                    className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                      pathname === '/doctor/alerts' ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-600'
                    }`}
                  >
                    Job Alerts &amp; Notify Me
                  </Link>
                </>
              )}
              {user.role === 'HOSPITAL' && (
                <Link
                  href="/hospital/dashboard"
                  onClick={() => setShowMobileMenu(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                    pathname === '/hospital/dashboard' ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-600'
                  }`}
                >
                  Hospital Shift Portal
                </Link>
              )}
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  onClick={() => setShowMobileMenu(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                    pathname === '/admin' ? 'bg-teal-50 text-teal-700 font-semibold' : 'text-slate-600'
                  }`}
                >
                  Verification Console
                </Link>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
