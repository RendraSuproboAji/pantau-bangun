'use client';

import React, { useState, useEffect } from 'react';
import { X, Sparkles, Camera, CheckCircle2, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { Project } from '@/domain/types';
import { ADMIN_KEY_STORAGE, ADMIN_MODEL_STORAGE } from '@/components/admin/AdminSettingsModal';

interface OpnameCalculatorModalProps {
  project: Project;
  initialStageId?: string;
  initialTaskId?: string;
  onClose: () => void;
  onSubmitOpname: (
    stageId: string,
    taskId: string,
    actualVolume: number,
    photoUrl: string
  ) => Promise<void>;
}

interface AiAnalysisResult {
  detectedElements: string[];
  estimatedProgressPercentage: number;
  estimatedVolume: number;
  confidenceScore: number;
  summary: string;
  reasoning: string;
}

const SAMPLE_FIELD_PHOTOS = [
  {
    name: 'Pengecoran Kolom & Balok',
    url: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Dinding Bata Ringan Hebel',
    url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Rangka Kuda-Kuda Baja Ringan',
    url: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=600&q=80',
  },
];

export function OpnameCalculatorModal({
  project,
  initialStageId,
  initialTaskId,
  onClose,
  onSubmitOpname,
}: OpnameCalculatorModalProps) {
  // Find initial stage and task
  const defaultStage =
    project.stages.find((s) => s.id === initialStageId) ||
    project.stages[2] ||
    project.stages[0];
  const defaultTask =
    defaultStage?.tasks.find((t) => t.id === initialTaskId) ||
    defaultStage?.tasks[0];

  const [selectedStageId, setSelectedStageId] = useState<string>(
    defaultStage?.id || ''
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    defaultTask?.id || ''
  );

  const currentStage = project.stages.find((s) => s.id === selectedStageId);
  const currentTask = currentStage?.tasks.find((t) => t.id === selectedTaskId);
  const plannedVol = currentTask?.plannedVolume || 1;

  // Percentage & Volume State (Slider is primary driver)
  const initialActual = currentTask?.actualVolume ?? 0;
  const initialPct = Math.min(
    100,
    Math.max(0, Math.round((initialActual / plannedVol) * 100))
  );

  const [progressPct, setProgressPct] = useState<number>(initialPct);
  const [photoUrl, setPhotoUrl] = useState<string>(
    currentTask?.latestPhotoUrl || SAMPLE_FIELD_PHOTOS[0].url
  );
  const [showPhotoUrlInput, setShowPhotoUrlInput] = useState<boolean>(false);

  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<AiAnalysisResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Submitting state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Update when task selection changes
  function handleTaskSelect(stageId: string, taskId: string) {
    setSelectedStageId(stageId);
    setSelectedTaskId(taskId);
    const s = project.stages.find((st) => st.id === stageId);
    const t = s?.tasks.find((tk) => tk.id === taskId);
    if (t) {
      const act = t.actualVolume ?? 0;
      const pct = Math.min(
        100,
        Math.max(0, Math.round((act / (t.plannedVolume || 1)) * 100))
      );
      setProgressPct(pct);
      if (t.latestPhotoUrl) {
        setPhotoUrl(t.latestPhotoUrl);
      }
    }
    setAiResult(null);
    setAiError(null);
  }

  // Calculate actual volume from percentage
  const actualVolume = Math.round(((plannedVol * progressPct) / 100) * 10) / 10;

  // Handle Preset Click
  function handlePresetClick(pct: number) {
    setProgressPct(pct);
  }

  // AI Vision Analysis using Central Admin Token
  async function handleAnalyzeWithAi() {
    if (!currentTask || !photoUrl.trim()) {
      setAiError('Silakan pilih foto bukti pekerjaan terlebih dahulu.');
      return;
    }

    setIsAnalyzing(true);
    setAiError(null);
    setAiResult(null);

    // Read Admin token silently (no token burden on mandor)
    let adminKey: string | undefined = undefined;
    let adminModel: string | undefined = undefined;
    try {
      adminKey = localStorage.getItem(ADMIN_KEY_STORAGE) || undefined;
      adminModel = localStorage.getItem(ADMIN_MODEL_STORAGE) || undefined;
    } catch (e) {
      console.error(e);
    }

    try {
      const res = await fetch('/api/ai/analyze-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photoUrl: photoUrl.trim(),
          wbsCode: currentTask.wbsCode,
          taskTitle: currentTask.title,
          uom: currentTask.uom,
          plannedVolume: currentTask.plannedVolume,
          ahspCode: currentTask.ahspCode,
          apiKey: adminKey,
          model: adminModel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menganalisis foto.');
      }

      const analysis: AiAnalysisResult = data.analysis;
      setAiResult(analysis);

      // Auto-apply AI percentage directly to progress
      if (typeof analysis.estimatedProgressPercentage === 'number') {
        setProgressPct(analysis.estimatedProgressPercentage);
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Terjadi kesalahan analisis foto.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (progressPct <= 0) {
      setSubmitError('Progres fisik harus lebih besar dari 0%.');
      return;
    }
    if (!photoUrl.trim()) {
      setSubmitError('Wajib melampirkan foto bukti pekerjaan lapangan.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitOpname(
        selectedStageId,
        selectedTaskId,
        actualVolume,
        photoUrl.trim()
      );
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Gagal mengirim laporan opname.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl p-4 sm:p-5 space-y-3.5 max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              📏
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Lapor Progres Lapangan
              </h3>
              <p className="text-[11px] text-slate-500">
                Hitung volume fisik sesuai BoQ atau gunakan deteksi foto AI
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* 1. Pilih Item Pekerjaan WBS */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Pekerjaan yang Dilaporkan
            </label>
            <select
              value={`${selectedStageId}::${selectedTaskId}`}
              onChange={(e) => {
                const [sId, tId] = e.target.value.split('::');
                handleTaskSelect(sId, tId);
              }}
              className="w-full border rounded-xl p-2.5 bg-slate-50 font-semibold text-slate-900 focus:bg-white focus:border-indigo-600"
            >
              {project.stages.map((stage) => (
                <optgroup
                  key={stage.id}
                  label={`Tahap ${stage.wbsCode} - ${stage.name}`}
                >
                  {stage.tasks.map((task) => (
                    <option key={task.id} value={`${stage.id}::${task.id}`}>
                      {task.wbsCode} {task.title} (Target BoQ: {task.plannedVolume}{' '}
                      {task.uom})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* 2. Foto Bukti Lapangan & Tombol AI */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-indigo-600" />
                Foto Fisik Lapangan
              </span>
              <button
                type="button"
                onClick={() => setShowPhotoUrlInput(!showPhotoUrlInput)}
                className="text-[10px] text-indigo-600 font-semibold hover:underline"
              >
                {showPhotoUrlInput ? 'Tutup URL' : 'Ganti Link Foto'}
              </button>
            </div>

            {/* Photo Preview & Quick Select */}
            <div className="flex items-center gap-2.5">
              <div className="w-24 h-18 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300 relative shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt="Bukti Lapangan"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      SAMPLE_FIELD_PHOTOS[0].url;
                  }}
                />
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-[10px] text-slate-500 block">
                  Pilih contoh foto lapangan:
                </span>
                <div className="flex flex-wrap gap-1">
                  {SAMPLE_FIELD_PHOTOS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPhotoUrl(sample.url);
                        setAiResult(null);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition ${
                        photoUrl === sample.url
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {sample.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Custom URL Input (Optional) */}
            {showPhotoUrlInput && (
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => {
                  setPhotoUrl(e.target.value);
                  setAiResult(null);
                }}
                placeholder="https://images.unsplash.com/..."
                className="w-full border rounded-lg p-2 font-mono text-[11px] bg-white"
              />
            )}

            {/* One-Touch AI Vision Button */}
            <button
              type="button"
              onClick={handleAnalyzeWithAi}
              disabled={isAnalyzing || !photoUrl.trim()}
              className="w-full py-2 px-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-98 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>AI sedang mengidentifikasi foto...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Hitung Otomatis Pakai AI (VLM)</span>
                </>
              )}
            </button>

            {/* Compact AI Result Alert */}
            {aiResult && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1 text-emerald-950">
                <div className="flex items-center justify-between font-bold text-[11px] text-emerald-900">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Rekomendasi AI: {aiResult.estimatedProgressPercentage}% (
                    {aiResult.estimatedVolume} {currentTask?.uom})
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold">
                    Akurasi {(aiResult.confidenceScore * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-[10px] text-emerald-800 leading-snug">
                  {aiResult.summary}
                </p>
              </div>
            )}

            {aiError && (
              <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[10px]">
                ⚠️ {aiError}
              </div>
            )}
          </div>

          {/* 3. Pengaturan Progres & Volume (Clean Slider) */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                  Progres Terpasang
                </span>
                <span className="text-[11px] text-slate-500">
                  {actualVolume} dari {plannedVol} {currentTask?.uom}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xl font-black text-indigo-700">
                  {progressPct}%
                </span>
              </div>
            </div>

            {/* Slider */}
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={progressPct}
              onChange={(e) => setProgressPct(Number(e.target.value))}
              className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />

            {/* Quick Preset Buttons */}
            <div className="grid grid-cols-4 gap-1.5">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePresetClick(pct)}
                  className={`py-1 rounded-lg text-xs font-bold transition border ${
                    progressPct === pct
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-indigo-200 hover:bg-indigo-50'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>

            {/* Subtle Basis Formula Note */}
            <p className="text-[10px] text-slate-500 text-center pt-0.5">
              Dasar hitungan: ({actualVolume} {currentTask?.uom} / {plannedVol}{' '}
              {currentTask?.uom}) × 100% = <strong>{progressPct}%</strong>
            </p>
          </div>

          {submitError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px]">
              ⚠️ {submitError}
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={isSubmitting || progressPct <= 0}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition disabled:opacity-50 text-xs flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Mengirim Laporan...</span>
              </>
            ) : (
              <span>Kirim Laporan Progres ({progressPct}%)</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
