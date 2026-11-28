'use client';

import React, { useState } from 'react';
import { Users, Banknote, Plus, Minus, CheckCircle } from 'lucide-react';
import { WorkerAttendance } from '@/domain/types';

interface WorkerPayrollCardProps {
  workers: WorkerAttendance[];
  onRecordKasbon: (workerId: string, amount: number) => Promise<void>;
  onUpdateAttendance: (workerId: string, daysWorked: number) => Promise<void>;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function WorkerPayrollCard({
  workers,
  onRecordKasbon,
  onUpdateAttendance,
}: WorkerPayrollCardProps) {
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [customKasbon, setCustomKasbon] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const totalPayrollWeekly = workers.reduce((acc, w) => {
    const gross = w.daysWorked * w.dailyRate;
    return acc + Math.max(0, gross - w.kasbonAmount);
  }, 0);

  const totalKasbonWeekly = workers.reduce((acc, w) => acc + w.kasbonAmount, 0);

  async function handleAddKasbon(workerId: string, amount: number) {
    if (amount <= 0) return;
    setIsSubmitting(true);
    await onRecordKasbon(workerId, amount);
    setIsSubmitting(false);
    setSelectedWorkerId(null);
    setCustomKasbon('');
  }

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3.5">
      {/* Header Ringkasan Sabtuan */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-600" />
            Buku Kasbon & Upah Sabtuan
          </span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-0.5">
            {formatRupiah(totalPayrollWeekly)}
          </div>
        </div>
        <div className="text-right">
          <span className="text-[11px] text-slate-400">Total Kasbon:</span>
          <p className="text-xs font-bold text-rose-600 font-mono">
            {formatRupiah(totalKasbonWeekly)}
          </p>
        </div>
      </div>

      {/* List Pekerja */}
      <div className="space-y-2.5">
        {workers.map((worker) => {
          const grossPay = worker.daysWorked * worker.dailyRate;
          const netPay = Math.max(0, grossPay - worker.kasbonAmount);

          return (
            <div
              key={worker.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900">
                      {worker.workerName}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-indigo-100 text-indigo-700">
                      {worker.trade.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Upah: {formatRupiah(worker.dailyRate)} / hari
                  </span>
                </div>

                <div className="text-right font-mono">
                  <span className="text-[10px] text-slate-400">Sisa Sabtuan:</span>
                  <p className="font-extrabold text-sm text-emerald-700">
                    {formatRupiah(netPay)}
                  </p>
                </div>
              </div>

              {/* Counter Hari Kerja & Catatan Kasbon */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">Hari Masuk:</span>
                  <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() =>
                        onUpdateAttendance(
                          worker.id,
                          Math.max(0, worker.daysWorked - 1)
                        )
                      }
                      className="p-1 hover:bg-slate-100 text-slate-600"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 font-bold font-mono text-slate-800 text-xs">
                      {worker.daysWorked}
                    </span>
                    <button
                      onClick={() =>
                        onUpdateAttendance(
                          worker.id,
                          Math.min(7, worker.daysWorked + 1)
                        )
                      }
                      className="p-1 hover:bg-slate-100 text-slate-600"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-rose-600 font-semibold font-mono">
                    Kasbon: {formatRupiah(worker.kasbonAmount)}
                  </span>
                  <button
                    onClick={() =>
                      setSelectedWorkerId(
                        selectedWorkerId === worker.id ? null : worker.id
                      )
                    }
                    className="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[10px] hover:bg-rose-100 transition"
                  >
                    + Kasbon
                  </button>
                </div>
              </div>

              {/* Form Input Kasbon Cepat */}
              {selectedWorkerId === worker.id && (
                <div className="p-2.5 rounded-lg bg-white border border-rose-200 mt-2 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-700">
                    Catat Kasbon untuk {worker.workerName}:
                  </p>
                  <div className="flex gap-1.5">
                    {[50_000, 100_000, 150_000].map((amt) => (
                      <button
                        key={amt}
                        disabled={isSubmitting}
                        onClick={() => handleAddKasbon(worker.id, amt)}
                        className="flex-1 py-1 rounded bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-[10px] font-semibold font-mono border border-slate-200 transition"
                      >
                        +{amt / 1000}rb
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      placeholder="Nominal lain (Rp)"
                      value={customKasbon}
                      onChange={(e) => setCustomKasbon(e.target.value)}
                      className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-rose-500 font-mono"
                    />
                    <button
                      disabled={isSubmitting || !customKasbon}
                      onClick={() =>
                        handleAddKasbon(worker.id, parseInt(customKasbon, 10) || 0)
                      }
                      className="px-3 py-1 bg-rose-600 text-white rounded text-xs font-bold disabled:opacity-50"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
