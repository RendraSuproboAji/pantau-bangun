'use client';

import React from 'react';
import { HardHat, Truck, Edit3, Plus } from 'lucide-react';
import { DailySiteLog, MaterialRequisition, WeatherType } from '@/domain/types';

interface MandorSiteSummaryCardProps {
  logs: DailySiteLog[];
  requisitions: MaterialRequisition[];
  onOpenDailyLog: () => void;
  onOpenMaterialSos: () => void;
}

const WEATHER_MAP: Record<WeatherType, { label: string; icon: string; color: string }> = {
  CERAH: { label: 'Cerah', icon: '☀️', color: 'text-amber-500 bg-amber-50' },
  MENDUNG: { label: 'Mendung', icon: '⛅', color: 'text-slate-600 bg-slate-100' },
  HUJAN_RINGAN: { label: 'Hujan Ringan', icon: '🌦️', color: 'text-blue-500 bg-blue-50' },
  HUJAN_LEBAT: { label: 'Hujan Lebat', icon: '⛈️', color: 'text-rose-600 bg-rose-50' },
};

export function MandorSiteSummaryCard({
  logs,
  requisitions,
  onOpenDailyLog,
  onOpenMaterialSos,
}: MandorSiteSummaryCardProps) {
  const latestLog = logs[0];
  const totalWorkers =
    (latestLog?.tukangBatuCount ?? 3) +
    (latestLog?.tukangBesiCount ?? 2) +
    (latestLog?.tukangKayuCount ?? 1) +
    (latestLog?.kenekCount ?? 4);

  const currentWeather: WeatherType = latestLog?.weather ?? 'CERAH';
  const weatherInfo = WEATHER_MAP[currentWeather] || WEATHER_MAP.CERAH;
  const pendingRequisitions = requisitions.filter((r) => r.status === 'PENDING');

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            👷
          </div>
          <div>
            <h3 className="font-bold text-xs sm:text-sm text-slate-900">
              Metrik Lapangan & Tenaga Kerja
            </h3>
            <p className="text-[11px] text-slate-500">
              Kondisi riil kehadiran tukang & logistik hari ini
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-mono font-bold">
          {new Date().toISOString().split('T')[0]}
        </span>
      </div>

      {/* 2x2 Metric Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        {/* Metric 1: Total Workers */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
            <HardHat className="w-3.5 h-3.5 text-blue-600" />
            Tukang Hadir
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-black text-slate-900">
              {totalWorkers}
            </span>
            <span className="text-[11px] text-slate-600 font-semibold">Orang</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            {latestLog?.tukangBatuCount ?? 3} Batu • {latestLog?.tukangBesiCount ?? 2} Besi •{' '}
            {latestLog?.tukangKayuCount ?? 1} Kayu • {latestLog?.kenekCount ?? 4} Kenek
          </p>
        </div>

        {/* Metric 2: Weather & Delays */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
            <span className="text-xs">{weatherInfo.icon}</span>
            Cuaca Kerja
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-slate-900">
              {weatherInfo.label}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            {(latestLog?.weatherDelayHours ?? 0) > 0
              ? `Kendala hujan ${latestLog?.weatherDelayHours} jam`
              : 'Kondisi kerja normal tanpa kendala'}
          </p>
        </div>
      </div>

      {/* Metric 3: Material Requisition Status Bar */}
      <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-amber-600 shrink-0" />
          <div>
            <span className="font-bold text-amber-950 text-[11px] block">
              Permintaan Bahan SOS: {pendingRequisitions.length} Item Menunggu
            </span>
            <span className="text-[10px] text-amber-800">
              {pendingRequisitions.length > 0
                ? pendingRequisitions.map((r) => r.materialName).join(', ')
                : 'Stok material di proyek dalam kondisi aman'}
            </span>
          </div>
        </div>
      </div>

      {/* Latest Note (if any) */}
      {latestLog?.quickNote && (
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-700 italic">
          &ldquo;{latestLog.quickNote}&rdquo;
        </div>
      )}

      {/* Action Buttons: Navigate to Reporting Section */}
      <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-bold">
        <button
          onClick={onOpenDailyLog}
          className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center gap-1.5 transition active:scale-95"
        >
          <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
          <span>Update Log & Tally</span>
        </button>
        <button
          onClick={onOpenMaterialSos}
          className="py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Ajukan Material SOS</span>
        </button>
      </div>
    </div>
  );
}
