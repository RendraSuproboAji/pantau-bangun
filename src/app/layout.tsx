import React from 'react';

export const metadata = {
  title: 'PantauBangun - Monitoring Konstruksi Rumah',
  description:
    'Aplikasi Monitoring Progres Fisik, RAB Dual-Ledger, Early Warning System, & Punch List Retensi',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-slate-50 text-slate-900 min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
