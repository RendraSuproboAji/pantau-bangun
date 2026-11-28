'use client';

import React, { useState } from 'react';
import { HardHat, Sun, CloudRain, Mic, Check } from 'lucide-react';
import { DailySiteLog, WeatherType } from '@/domain/types';

interface DailySiteLogCardProps {
  logs: DailySiteLog[];
  onSubmitLog: (
    weather: WeatherType,
    delayHours: number,
    batu: number,
    besi: number,
    kayu: number,
    kenek: number,
    note: string
  ) => Promise<void>;
}

export function DailySiteLogCard({
  logs,
  onSubmitLog,
}: DailySiteLogCardProps) {
  const latest = logs[0];
  const [batu, setBatu] = useState<number>(latest?.tukangBatuCount ?? 3);
  const [besi, setBesi] = useState<number>(latest?.tukangBesiCount ?? 2);
  const [kayu, setKayu] = useState<number>(latest?.tukangKayuCount ?? 1);
  const [kenek, setKenek] = useState<number>(latest?.kenekCount ?? 4);
  const [weather, setWeather] = useState<WeatherType>(latest?.weather ?? 'CERAH');
  const [delayHours, setDelayHours] = useState<number>(latest?.weatherDelayHours ?? 0);
  const [note, setNote] = useState<string>(latest?.quickNote ?? '');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);

  function simulateVoiceDictation() {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setNote(
        (prev) =>
          (prev ? prev + ' ' : '') +
          'Pemasangan bata hebel lantai 2 selesai 80 persen, perakitan besi kolom siap dicor.'
      );
    }, 1200);
  }

  async function handleSave() {
    setIsSubmitting(true);
    await onSubmitLog(weather, delayHours, batu, besi, kayu, kenek, note);
    setIsSubmitting(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  }

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <HardHat className="w-3.5 h-3.5 text-blue-600" />
            Laporan Harian Lapangan (Daily Site Log)
          </span>
          <p className="text-xs text-slate-500 mt-0.5">
            Jumlah tukang hadir & kondisi cuaca kerja hari ini
          </p>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-mono font-bold">
          {new Date().toISOString().split('T')[0]}
        </span>
      </div>

      {/* Tally Counter Tukang & Kenek */}
      <div className="space-y-2">
        <span className="text-[10px] font-semibold text-slate-400 uppercase">
          Tally Tenaga Kerja Hadir Hari Ini:
        </span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Tukang Batu', val: batu, set: setBatu },
            { label: 'Tukang Besi', val: besi, set: setBesi },
            { label: 'Tukang Kayu', val: kayu, set: setKayu },
            { label: 'Kenek / Pekerja', val: kenek, set: setKenek },
          ].map((item) => (
            <div
              key={item.label}
              className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
            >
              <span className="text-xs font-medium text-slate-700">
                {item.label}
              </span>
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => item.set(Math.max(0, item.val - 1))}
                  className="w-5 h-5 flex items-center justify-center font-bold text-slate-500 hover:bg-slate-100 rounded text-xs"
                >
                  -
                </button>
                <span className="w-5 text-center font-bold font-mono text-xs text-slate-900">
                  {item.val}
                </span>
                <button
                  type="button"
                  onClick={() => item.set(item.val + 1)}
                  className="w-5 h-5 flex items-center justify-center font-bold text-slate-500 hover:bg-slate-100 rounded text-xs"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 text-right font-medium">
          Total Tenaga Kerja:{' '}
          <strong className="text-slate-900">{batu + besi + kayu + kenek} Orang</strong>
        </p>
      </div>

      {/* Kondisi Cuaca & Delay Hujan */}
      <div className="space-y-1.5 pt-1 border-t border-slate-100">
        <span className="text-[10px] font-semibold text-slate-400 uppercase">
          Kondisi Cuaca & Dampak Hujan:
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              ['CERAH', '☀️ Cerah'],
              ['MENDUNG', '⛅ Mendung'],
              ['HUJAN_RINGAN', '🌧️ Gerimis'],
              ['HUJAN_LEBAT', '⛈️ Deras'],
            ] as const
          ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setWeather(val);
                  if (!val.startsWith('HUJAN')) {
                    setDelayHours(0);
                  }
                }}
                className={`py-1.5 rounded-lg text-[10px] font-bold border transition ${
                weather === val
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {weather.startsWith('HUJAN') && (
          <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50 border border-blue-200 text-xs">
            <span className="text-blue-900 font-medium">
              Jam Kerja Terhenti Akibat Hujan:
            </span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="8"
                step="0.5"
                value={delayHours}
                onChange={(e) => setDelayHours(parseFloat(e.target.value) || 0)}
                className="w-12 px-1.5 py-0.5 bg-white border border-blue-300 rounded text-center text-xs font-mono font-bold"
              />
              <span className="text-blue-900 font-bold">Jam</span>
            </div>
          </div>
        )}
      </div>

      {/* Catatan Mandor Lapangan + Voice Dictation Button */}
      <div className="space-y-1.5 pt-1 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold text-slate-400 uppercase">
            Catatan Lapangan & Kendala:
          </span>
          <button
            type="button"
            onClick={simulateVoiceDictation}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 transition ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
            }`}
          >
            <Mic className="w-3 h-3" />
            {isListening ? 'Mendengarkan...' : '🎙️ Dikte Suara'}
          </button>
        </div>
        <textarea
          rows={2}
          placeholder="Tulis atau rekam aktivitas harian mandor..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:bg-white"
        />
      </div>

      {/* Tombol Simpan */}
      <div className="flex items-center justify-between pt-1">
        {savedSuccess ? (
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> Laporan Hari Ini Tersimpan
          </span>
        ) : (
          <span className="text-[10px] text-slate-400 italic">
            Otomatis dicatat ke log legal proyek
          </span>
        )}

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm disabled:opacity-50 transition"
        >
          Simpan Log Lapangan
        </button>
      </div>
    </div>
  );
}
