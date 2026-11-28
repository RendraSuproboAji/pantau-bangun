import React from 'react';
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PantauBangun - Monitoring Konstruksi Rumah',
  description:
    'Aplikasi Monitoring Progres Fisik, RAB Dual-Ledger, Early Warning System, & Punch List Retensi',
  applicationName: 'PantauBangun',
  appleWebApp: {
    capable: true,
    title: 'PantauBangun',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: { telephone: false },
};

// Mobile-first viewport: lebar perangkat, dukung notch (viewport-fit=cover),
// dan warna status bar mengikuti header indigo.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#4338ca',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-900 min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
