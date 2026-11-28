'use client';

import React, { useState } from 'react';
import { Palette, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { MaterialSelectionItem } from '@/domain/types';
import { SafeImage } from '@/components/ui/SafeImage';

interface MaterialSelectionSheetProps {
  selections: MaterialSelectionItem[];
  onApproveSelection: (selectionId: string) => Promise<void>;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function MaterialSelectionSheet({
  selections,
  onApproveSelection,
}: MaterialSelectionSheetProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const pendingCount = selections.filter((s) => s.status === 'PENDING').length;

  async function handleApprove(id: string) {
    setLoadingId(id);
    await onApproveSelection(id);
    setLoadingId(null);
  }

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-indigo-600" />
            Katalog Pilihan Material (Selection Sheet)
          </span>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih spesifikasi keramik, cat, dan sanitair rumah Anda
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
            {pendingCount} Butuh Keputusan
          </span>
        )}
      </div>

      {/* List Item Material */}
      <div className="space-y-3">
        {selections.map((item) => {
          const deltaPerUnit =
            item.selectedPricePerUnit - item.baseAllowancePerUnit;
          const totalVariance = deltaPerUnit * item.volume;
          const isOverAllowance = deltaPerUnit > 0;
          const isApproved = item.status === 'APPROVED_BY_OWNER';

          return (
            <div
              key={item.id}
              className={`rounded-2xl border transition overflow-hidden ${
                isApproved
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : 'border-slate-200 bg-white hover:border-indigo-300'
              }`}
            >
              {/* Product Photo & Header */}
              <div className="relative h-28 w-full bg-slate-100 overflow-hidden">
                <SafeImage
                  src={item.photoUrl}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold">
                  {item.category.replace('_', ' ')}
                </span>
                {isApproved && (
                  <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                    <CheckCircle className="w-3 h-3" /> Disetujui
                  </span>
                )}
              </div>

              {/* Specs & Pricing Details */}
              <div className="p-3 space-y-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    {item.brand}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {item.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {item.specCode} • Kebutuhan: {item.volume} unit/m²
                  </p>
                </div>

                {/* Allowance Calculation Breakdown */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 text-[11px]">
                  <div className="flex justify-between text-slate-500">
                    <span>Pagu RAB Dasar Kontrak:</span>
                    <span className="font-mono">
                      {formatRupiah(item.baseAllowancePerUnit)} / unit
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-800 font-medium">
                    <span>Harga Material Pilihan:</span>
                    <span className="font-mono">
                      {formatRupiah(item.selectedPricePerUnit)} / unit
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1 mt-1 border-t border-slate-200/70 font-bold">
                    <span>Selisih Biaya Total:</span>
                    {isOverAllowance ? (
                      <span className="text-rose-600 font-mono flex items-center gap-1">
                        +{formatRupiah(totalVariance)} (Upgrade)
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-mono">
                        Sesuai Pagu (Rp 0)
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                {!isApproved && (
                  <div className="pt-1">
                    <button
                      type="button"
                      disabled={loadingId === item.id}
                      onClick={() => handleApprove(item.id)}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition disabled:opacity-50"
                    >
                      {loadingId === item.id ? (
                        'Menyimpan...'
                      ) : (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          Setujui Pilihan Ini
                          {isOverAllowance && ' (Otomatis Buat Addendum)'}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
