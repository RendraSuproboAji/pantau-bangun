'use client';

import React, { useEffect, useState } from 'react';

interface ChartClientWrapperProps {
  children: React.ReactNode;
  minHeight?: string;
}

export function ChartClientWrapper({
  children,
  minHeight = '220px',
}: ChartClientWrapperProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        style={{ minHeight }}
        className="w-full bg-slate-100/70 rounded-2xl animate-pulse flex flex-col items-center justify-center border border-slate-200/60"
      >
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2" />
        <span className="text-[11px] text-slate-500 font-medium">
          Memuat visualisasi metrik...
        </span>
      </div>
    );
  }

  return <div className="w-full select-none">{children}</div>;
}
