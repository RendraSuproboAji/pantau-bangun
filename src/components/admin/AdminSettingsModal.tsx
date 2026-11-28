'use client';

import React, { useState, useEffect } from 'react';
import { X, Key, ShieldCheck, Check, Sparkles, AlertCircle } from 'lucide-react';

interface AdminSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ADMIN_KEY_STORAGE = 'pantaubangun_admin_openrouter_key';
export const ADMIN_MODEL_STORAGE = 'pantaubangun_admin_openrouter_model';

export function AdminSettingsModal({ isOpen, onClose }: AdminSettingsModalProps) {
  const [apiKey, setApiKey] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('google/gemini-2.0-flash-001');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [showKey, setShowKey] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      try {
        const savedKey = localStorage.getItem(ADMIN_KEY_STORAGE) || '';
        const savedModel =
          localStorage.getItem(ADMIN_MODEL_STORAGE) || 'google/gemini-2.0-flash-001';
        setApiKey(savedKey);
        setSelectedModel(savedModel);
        setIsSaved(false);
      } catch (err) {
        console.error(err);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (apiKey.trim()) {
        localStorage.setItem(ADMIN_KEY_STORAGE, apiKey.trim());
      } else {
        localStorage.removeItem(ADMIN_KEY_STORAGE);
      }
      localStorage.setItem(ADMIN_MODEL_STORAGE, selectedModel);
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        onClose();
      }, 800);
    } catch (err) {
      console.error(err);
    }
  }

  function handleClear() {
    setApiKey('');
    try {
      localStorage.removeItem(ADMIN_KEY_STORAGE);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 1200);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              ⚙️
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Pengaturan Admin & Token AI
              </h3>
              <p className="text-[11px] text-slate-500">
                Konfigurasi OpenRouter terpusat untuk seluruh mandor & user
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup panel"
            className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900">Khusus Pihak Admin:</strong> Mandor dan
            Pemilik Rumah tidak akan dibebani memasukkan token. Saat mandor memotret
            pekerjaan dan menekan tombol AI, sistem otomatis menggunakan token admin yang
            disimpan di sini.
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          {/* API Key */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-800 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-indigo-600" />
                OpenRouter API Key
              </label>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-[10px] text-indigo-600 font-semibold hover:underline"
              >
                {showKey ? 'Sembunyikan' : 'Lihat'}
              </button>
            </div>
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-or-v1-xxxxxxxxxxxxxxxxxxxx"
              className="w-full border rounded-xl p-2.5 font-mono text-xs bg-slate-50 focus:bg-white focus:border-indigo-600 outline-none"
            />
            <div className="mt-1 flex items-center justify-between text-[11px]">
              {apiKey.trim() ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  Token Terpasang & Aktif
                </span>
              ) : (
                <span className="text-amber-600 font-medium flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                  Belum ada token (Mode Simulasi Cerdas)
                </span>
              )}
              {apiKey.trim() && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-rose-600 hover:underline"
                >
                  Hapus Token
                </button>
              )}
            </div>
          </div>

          {/* Vision Model Selection */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Model AI Vision (VLM)
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full border rounded-xl p-2.5 bg-slate-50 font-medium text-slate-900 focus:bg-white"
            >
              <option value="google/gemini-2.0-flash-001">
                Google: Gemini 2.0 Flash (Sangat Cepat & Direkomendasikan)
              </option>
              <option value="openai/gpt-4o-mini">
                OpenAI: GPT-4o Mini Vision (Akurat & Ringan)
              </option>
              <option value="anthropic/claude-3.5-sonnet">
                Anthropic: Claude 3.5 Sonnet (Presisi Tinggi)
              </option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
            >
              Tutup
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Tersimpan!</span>
                </>
              ) : (
                <span>Simpan Pengaturan</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
