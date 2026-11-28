'use client';

import React from 'react';
import { EwsResult, Project } from '@/domain/types';
import { calculatePlannedProgress } from '@/domain/progress-engine';

interface KpiMetricsGridProps {
  physicalProgress: number;
  ews: EwsResult | null;
  project: Project | null;
}

export function KpiMetricsGrid({
  physicalProgress,
  ews,
  project,
}: KpiMetricsGridProps) {
  // Compute dynamic planned progress from project schedule (fallback 21.0% if schedule unavailable)
  const computedPlanned =
    project?.startDate && project?.targetEndDate
      ? calculatePlannedProgress(project.startDate, project.targetEndDate)
      : 21.0;
  const plannedProgress = computedPlanned > 0 ? computedPlanned : 21.0;
  const progressDiff = Math.round((physicalProgress - plannedProgress) * 10) / 10;
  const isProgressAhead = progressDiff >= 0;

  // Schedule Performance Index (SPI = EV / PV)
  const spi =
    plannedProgress > 0
      ? Math.round((physicalProgress / plannedProgress) * 100) / 100
      : 1.0;
  const isSpiGood = spi >= 1.0;

  // Cost Performance Index (CPI = EV / AC)
  const financialRatio = ews?.effectiveSpendPercentage ?? 0;
  const cpi =
    financialRatio > 0
      ? Math.round((physicalProgress / financialRatio) * 100) / 100
      : 1.0;
  const isCpiGood = cpi >= 1.0;

  // Calculate remaining days
  const now = new Date();
  const targetDate = project?.targetEndDate
    ? new Date(project.targetEndDate)
    : new Date(now.getTime() + 105 * 24 * 60 * 60 * 1000);
  const remainingDays = Math.max(
    0,
    Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  return (
    <div className="grid grid-cols-2 gap-2.5 w-full">
      {/* 1. Progres Fisik Kumulatif */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Progres Fisik
          </span>
          <div className="text-xl font-bold font-mono tracking-tight text-slate-900 mt-0.5">
            {physicalProgress.toFixed(1)}%
          </div>
        </div>

        <div className="mt-2">
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-1">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, physicalProgress))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-slate-400">Target: {plannedProgress}%</span>
            <span
              className={`font-semibold px-1 rounded text-[9px] ${
                isProgressAhead
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-rose-700 bg-rose-50'
              }`}
            >
              {isProgressAhead ? `+${progressDiff}%` : `${progressDiff}%`}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Kinerja Jadwal (SPI) */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Kinerja Jadwal (SPI)
          </span>
          <div className="text-xl font-bold font-mono tracking-tight text-slate-900 mt-0.5">
            {spi.toFixed(2)}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">Status Waktu:</span>
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
              isSpiGood
                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                : 'text-rose-700 bg-rose-50 border border-rose-200'
            }`}
          >
            {isSpiGood ? '✓ Tepat Waktu' : '⚠ Delay'}
          </span>
        </div>
      </div>

      {/* 3. Kinerja Biaya (CPI) */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Kinerja Biaya (CPI)
          </span>
          <div className="text-xl font-bold font-mono tracking-tight text-slate-900 mt-0.5">
            {cpi.toFixed(2)}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">Efisiensi Kas:</span>
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
              isCpiGood
                ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                : 'text-rose-700 bg-rose-50 border border-rose-200'
            }`}
          >
            {isCpiGood ? '✓ Efisien' : '⚠ Overrun'}
          </span>
        </div>
      </div>

      {/* 4. Sisa Waktu Proyek */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Sisa Waktu
          </span>
          <div className="text-xl font-bold font-mono tracking-tight text-slate-900 mt-0.5">
            {remainingDays}{' '}
            <span className="text-xs font-normal text-slate-400">Hari</span>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-slate-400">Target Akhir:</span>
          <span className="text-[9px] font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
            {project?.targetEndDate || '15 Des 2026'}
          </span>
        </div>
      </div>
    </div>
  );
}
