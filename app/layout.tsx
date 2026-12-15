import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import DemoBar from '@/components/DemoBar';

export const metadata: Metadata = {
  title: 'MedShift | Verified Locum Marketplace for MBBS Doctors & Hospitals',
  description:
    'Verified locum & temporary duty marketplace connecting MBBS-graduated doctors preparing for PG entrance exams with verified hospitals and clinics.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const showDemoBar =
    process.env.NEXT_PUBLIC_ENABLE_DEMO_BAR === 'true' ||
    process.env.NODE_ENV !== 'production';

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-800 font-sans selection:bg-teal-100 selection:text-teal-900">
        {showDemoBar && <DemoBar />}
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800">MedShift India</span>
              <span>•</span>
              <span>MBBS Locum & Temporary Duty Network</span>
            </div>
            <div className="text-slate-400">
              National Medical Commission (NMC) & Clinical Establishments Act Compliant
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
