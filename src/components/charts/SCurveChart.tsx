'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { ChartClientWrapper } from './ChartClientWrapper';

export interface SCurveDataPoint {
  week: string;
  rencana: number;
  realisasi: number | null;
}

interface SCurveChartProps {
  currentProgress: number; // 0..100
}

export function SCurveChart({ currentProgress }: SCurveChartProps) {
  // 12-week residential project schedule baseline (Sigmoidal S-Curve)
  const plannedCurve = [
    3.0, 7.0, 13.0, 21.0, 33.0, 47.0, 62.0, 75.0, 86.0, 93.0, 97.0, 100.0,
  ];

  // Derive active week dynamically from progress so cutoff aligns with scenario
  const currentWeekIdx = useMemo(() => {
    const idx = plannedCurve.findIndex((p) => p >= currentProgress);
    return idx === -1 ? plannedCurve.length - 1 : Math.max(0, idx);
  }, [currentProgress]);

  const data: SCurveDataPoint[] = useMemo(
    () =>
      plannedCurve.map((planned, idx) => {
        const weekLabel = `M-${idx + 1}`;
        if (idx < currentWeekIdx) {
          const factor = (idx + 1) / (currentWeekIdx + 1);
          const pastActual = Math.round(currentProgress * factor * 10) / 10;
          return { week: weekLabel, rencana: planned, realisasi: pastActual };
        } else if (idx === currentWeekIdx) {
          return {
            week: weekLabel,
            rencana: planned,
            realisasi: Math.round(currentProgress * 10) / 10,
          };
        } else {
          return { week: weekLabel, rencana: planned, realisasi: null };
        }
      }),
    [currentProgress, currentWeekIdx]
  );

  const [activePoint, setActivePoint] = useState<SCurveDataPoint>(
    data[currentWeekIdx]
  );

  useEffect(() => {
    setActivePoint(data[currentWeekIdx]);
  }, [data, currentWeekIdx]);

  const deviasi =
    activePoint.realisasi !== null
      ? Math.round((activePoint.realisasi - activePoint.rencana) * 10) / 10
      : null;
  const isAhead = deviasi !== null && deviasi >= 0;

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
      {/* Live Scrubbing Header (Thumb-friendly on mobile) */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Kurva S • {activePoint.week}
            </span>
          </div>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl font-bold font-mono text-slate-900 tracking-tight">
              {activePoint.realisasi !== null
                ? `${activePoint.realisasi.toFixed(1)}%`
                : 'Belum Mulai'}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              (Rencana: {activePoint.rencana.toFixed(1)}%)
            </span>
          </div>
        </div>

        {/* Deviation Badge */}
        {deviasi !== null ? (
          <div
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 ${
              isAhead
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            <span>{isAhead ? '▲' : '▼'}</span>
            <span>
              {Math.abs(deviasi)}% {isAhead ? 'Cepat' : 'Lambat'}
            </span>
          </div>
        ) : (
          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500 font-medium">
            Masa Depan
          </span>
        )}
      </div>

      {/* Chart Canvas */}
      <ChartClientWrapper minHeight="210px">
        <div className="w-full h-52 -ml-2 touch-pan-y">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 10, left: -22, bottom: 0 }}
              onMouseMove={(state: any) => {
                if (state?.activePayload?.[0]?.payload) {
                  setActivePoint(state.activePayload[0].payload as SCurveDataPoint);
                }
              }}
              onTouchMove={(state: any) => {
                if (state?.activePayload?.[0]?.payload) {
                  setActivePoint(state.activePayload[0].payload as SCurveDataPoint);
                }
              }}
            >
              <defs>
                <linearGradient id="scurveActualGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />

              <XAxis
                dataKey="week"
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />

              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                unit="%"
              />

              {/* Cut-off Reference Line */}
              <ReferenceLine
                x={data[currentWeekIdx].week}
                stroke="#3b82f6"
                strokeDasharray="2 2"
                label={{
                  value: 'Hari Ini',
                  position: 'insideTopLeft',
                  fill: '#2563eb',
                  fontSize: 9,
                }}
              />

              {/* 1. Planned Cumulative Baseline */}
              <Line
                type="monotone"
                dataKey="rencana"
                name="Rencana"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />

              {/* 2. Actual Realization Area Fill */}
              <Area
                type="monotone"
                dataKey="realisasi"
                fill="url(#scurveActualGrad)"
                stroke="none"
                isAnimationActive={false}
              />

              {/* 3. Actual Realization Line */}
              <Line
                type="monotone"
                dataKey="realisasi"
                name="Realisasi"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{
                  r: 3,
                  fill: '#2563eb',
                  strokeWidth: 1.5,
                  stroke: '#ffffff',
                }}
                activeDot={{
                  r: 5,
                  fill: '#1d4ed8',
                  stroke: '#ffffff',
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />

              {/* Hidden tooltip triggers onMouseMove */}
              <Tooltip
                content={() => null}
                cursor={{
                  stroke: '#2563eb',
                  strokeWidth: 1.5,
                  strokeDasharray: '2 2',
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </ChartClientWrapper>

      {/* Mini Legend & Instruction */}
      <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-slate-100 text-[11px] text-slate-500">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400" />
            <span>Target Rencana</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-blue-600 rounded-full" />
            <span className="font-medium text-slate-800">Realisasi</span>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 italic">Geser grafik untuk cek</span>
      </div>
    </div>
  );
}
