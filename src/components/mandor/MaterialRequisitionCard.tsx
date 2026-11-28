'use client';

import React, { useState } from 'react';
import { Truck, AlertCircle, Plus, Check } from 'lucide-react';
import { MaterialRequisition, MaterialUrgency } from '@/domain/types';

interface MaterialRequisitionCardProps {
  requisitions: MaterialRequisition[];
  onSubmitRequisition: (
    materialName: string,
    quantity: number,
    uom: string,
    urgency: MaterialUrgency
  ) => Promise<void>;
}

const QUICK_MATERIALS = [
  { name: 'Semen Portland 40kg', uom: 'sak' },
  { name: 'Pasir Pasang', uom: 'truk' },
  { name: 'Bata Ringan Hebel 10cm', uom: 'm³' },
  { name: 'Besi Beton Ulir D13', uom: 'batang' },
];

export function MaterialRequisitionCard({
  requisitions,
  onSubmitRequisition,
}: MaterialRequisitionCardProps) {
  const [materialName, setMaterialName] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('20');
  const [uom, setUom] = useState<string>('sak');
  const [urgency, setUrgency] = useState<MaterialUrgency>('BESOK_PAGI');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!materialName.trim()) return;
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) return;

    setIsSubmitting(true);
    await onSubmitRequisition(materialName.trim(), qty, uom.trim(), urgency);
    setIsSubmitting(false);
    setMaterialName('');
    setShowForm(false);
  }

  function handleQuickSelect(item: { name: string; uom: string }) {
    setMaterialName(item.name);
    setUom(item.uom);
    setShowForm(true);
  }

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-amber-600" />
            Permintaan Material SOS (Stok Tipis)
          </span>
          <p className="text-xs text-slate-500 mt-0.5">
            Ajukan pesanan bahan ke Pemilik sebelum stok habis
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition"
        >
          <Plus className="whitespace-nowrap shrink-0 w-3.5 h-3.5" />
          + Order
        </button>
      </div>

      {/* Quick Select Buttons */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold text-slate-400 uppercase">
          Pilihan Cepat Bahan Lapangan:
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {QUICK_MATERIALS.map((mat) => (
            <button
              key={mat.name}
              type="button"
              onClick={() => handleQuickSelect(mat)}
              className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-amber-400 bg-slate-50 hover:bg-amber-50/50 text-[11px] text-slate-700 font-medium transition truncate"
            >
              + {mat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Form Tambah Permintaan */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 space-y-2.5 text-xs"
        >
          <p className="font-bold text-amber-900">
            Formulir Permintaan Tambahan Bahan:
          </p>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Nama Material & Spesifikasi:
            </label>
            <input
              type="text"
              required
              placeholder="Misal: Semen Gresik 40kg"
              value={materialName}
              onChange={(e) => setMaterialName(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                Jumlah Kebutuhan:
              </label>
              <input
                type="number"
                required
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                Satuan:
              </label>
              <input
                type="text"
                required
                value={uom}
                onChange={(e) => setUom(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tingkat Urgensi Pengiriman:
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {(
                [
                  ['HARI_INI', '🚨 Hari Ini'],
                  ['BESOK_PAGI', '⚡ Besok Pagi'],
                  ['LUSA', '📦 Lusa'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setUrgency(val)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold border transition ${
                    urgency === val
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-slate-600 text-xs font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 bg-amber-600 text-white font-bold rounded-lg text-xs shadow-sm disabled:opacity-50"
            >
              Kirim ke Pemilik
            </button>
          </div>
        </form>
      )}

      {/* List Permintaan Material Aktif */}
      <div className="space-y-2">
        <span className="text-[10px] font-semibold text-slate-400 uppercase">
          Daftar Pengajuan ({requisitions.length}):
        </span>

        {requisitions.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2 text-center">
            Belum ada permintaan material darurat.
          </p>
        ) : (
          requisitions.map((req) => (
            <div
              key={req.id}
              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-800">
                    {req.materialName}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      req.urgency === 'HARI_INI'
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : req.urgency === 'BESOK_PAGI'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {req.urgency.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono">
                  Jumlah: <strong>{req.quantity} {req.uom}</strong>
                </p>
              </div>

              <div>
                {req.status === 'DELIVERED' ? (
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] flex items-center gap-1">
                    <Truck className="w-3 h-3" />
                    Terkirim
                  </span>
                ) : req.status === 'APPROVED' ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Disetujui
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Menunggu
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
