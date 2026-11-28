'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ConstructionStage, FinancialTx } from '@/domain/types';
import { ChartClientWrapper } from './ChartClientWrapper';

interface BudgetVsActualChartProps {
  stages: ConstructionStage[];
  transactions: FinancialTx[];
}

function formatJuta(amount: number): string {
  return `${(amount / 1_000_000).toFixed(1)}jt`;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function BudgetVsActualChart({
  stages,
  transactions,
}: BudgetVsActualChartProps) {
  // Aggregate actual approved spend per stage
  const approvedTxByStage: Record<string, number> = {};
  let totalApprovedSpend = 0;

  transactions.forEach((tx) => {
    if (tx.status === 'APPROVED') {
      totalApprovedSpend += tx.amount;
      if (tx.stageId && tx.txType !== 'DP') {
        approvedTxByStage[tx.stageId] =
          (approvedTxByStage[tx.stageId] || 0) + tx.amount;
      }
    }
  });

  const chartData = stages.map((stg) => {
    // If no direct stage transaction, use proportional spend based on tasks actualVolume / plannedVolume
    const directSpend = approvedTxByStage[stg.id] || 0;
    const rabJt = Math.round((stg.allocatedBudget / 1_000_000) * 10) / 10;
    const realisasiJt = Math.round((directSpend / 1_000_000) * 10) / 10;

    // Short label for mobile Y-Axis
    const cleanName = stg.name.replace('Pekerjaan ', '');
    const shortTitle =
      cleanName.length > 12 ? `${cleanName.slice(0, 11).trimEnd()}…` : cleanName;

    return {
      stageId: stg.id,
      shortName: `${stg.wbsCode} ${shortTitle}`,
      fullName: stg.name,
      rabJt,
      realisasiJt,
      rabRaw: stg.allocatedBudget,
      realisasiRaw: directSpend,
    };
  });

  const totalRAB = stages.reduce((acc, s) => acc + s.allocatedBudget, 0);
  const serapanPct =
    totalRAB > 0
      ? Math.round((totalApprovedSpend / totalRAB) * 1000) / 10
      : 0;

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
      {/* Header Info */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 mb-2">
        <div className="min-w-0">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Kas Keluar per Tahap WBS
          </span>
          <div className="text-lg font-bold font-mono text-slate-900 mt-0.5 leading-tight">
            {formatRupiah(totalApprovedSpend)}
          </div>
          <div className="text-[11px] text-slate-400">
            dari RAB {formatRupiah(totalRAB)} (termasuk DP & termin)
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="whitespace-nowrap text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-bold font-mono border border-blue-200">
            {serapanPct}% Terpakai
          </span>
        </div>
      </div>

      {/* Horizontal Bar Chart (Ideal for Mobile 360-400px) */}
      <ChartClientWrapper minHeight="230px">
        <div className="w-full h-56 -ml-3 touch-pan-y">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={chartData}
              barCategoryGap={5}
              margin={{ top: 5, right: 15, left: 10, bottom: -5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#f1f5f9"
              />
              <XAxis
                type="number"
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `Rp ${v}jt`}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                stroke="#475569"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                width={92}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload;
                  const variance = item.realisasiRaw - item.rabRaw;
                  const isOver = variance > 0;
                  return (
                    <div className="bg-slate-900 text-white rounded-xl p-3 shadow-xl text-xs border border-slate-700 max-w-[240px]">
                      <p className="font-semibold text-slate-200 mb-1.5 border-b border-slate-800 pb-1">
                        {item.fullName}
                      </p>
                      <div className="flex justify-between gap-3 text-slate-300 py-0.5">
                        <span>Pagu RAB:</span>
                        <span className="font-mono font-medium">
                          {formatRupiah(item.rabRaw)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3 text-slate-300 py-0.5">
                        <span>Realisasi Kas:</span>
                        <span className="font-mono font-medium text-blue-400">
                          {formatRupiah(item.realisasiRaw)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3 pt-1.5 mt-1 border-t border-slate-800 font-semibold text-[11px]">
                        <span>Status Varian:</span>
                        <span
                          className={
                            isOver ? 'text-rose-400' : 'text-emerald-400'
                          }
                        >
                          {isOver
                            ? `+${formatRupiah(variance)} (Over)`
                            : item.realisasiRaw === 0
                            ? 'Belum Terealisasi'
                            : `${formatRupiah(Math.abs(variance))} (Sisa)`}
                        </span>
                      </div>
                    </div>
                  );
                }}
              />
              {/* Target RAB Bar (Cool Muted Gray) */}
              <Bar
                dataKey="rabJt"
                fill="#cbd5e1"
                radius={[0, 4, 4, 0]}
                barSize={7}
                name="Pagu RAB"
              />
              {/* Actual Realization Bar (Solid Royal Blue) */}
              <Bar
                dataKey="realisasiJt"
                fill="#2563eb"
                radius={[0, 4, 4, 0]}
                barSize={7}
                name="Realisasi"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartClientWrapper>

      {/* Legend */}
      <div className="flex items-center justify-end gap-4 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-slate-300 rounded-sm" />
          <span>Pagu RAB</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-blue-600 rounded-sm" />
          <span className="font-medium text-slate-800">Realisasi Kas</span>
        </div>
      </div>
    </div>
  );
}
