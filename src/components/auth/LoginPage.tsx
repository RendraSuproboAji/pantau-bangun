'use client';

import React, { useState } from 'react';
import {
  UserCheck,
  HardHat,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  MapPin,
  Calendar,
  AlertCircle,
  Building2,
  Users,
  CheckCircle2,
} from 'lucide-react';
import {
  OWNER_PERSONAS,
  MANDOR_PERSONAS,
  OwnerPersona,
  MandorPersona,
} from '@/domain/personas';
import { ScenarioId } from '@/domain/scenario-presets';
import { UserRole } from '@/domain/types';
import { AdminSettingsModal } from '@/components/admin/AdminSettingsModal';
import { SafeImage, initialsOf } from '@/components/ui/SafeImage';

interface LoginPageProps {
  onLogin: (
    role: UserRole,
    personaId: string,
    scenarioId: ScenarioId,
    personaName: string
  ) => void;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [activeRoleTab, setActiveRoleTab] = useState<UserRole>('OWNER');
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-slate-100 pb-16">
      {/* HERO HEADER */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 text-white pt-6 pb-14 px-5 rounded-b-[2.5rem] shadow-md">
        <div className="max-w-md mx-auto text-center space-y-2.5">
          <div className="flex items-center justify-between mb-1">
            <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-semibold border border-white/20">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>SNI & PUPR Ready</span>
            </div>
            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-[11px] px-3 py-1 rounded-full shadow-md transition active:scale-95"
            >
              <span>⚙️ Panel Admin & Token AI</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2.5 pt-1">
            <div className="w-10 h-10 rounded-2xl bg-white text-indigo-700 flex items-center justify-center font-black text-xl shadow-md">
              PB
            </div>
            <h1 className="text-2xl font-black tracking-tight">PantauBangun</h1>
          </div>

          <p className="text-xs text-indigo-100 max-w-xs mx-auto leading-relaxed">
            Platform monitoring konstruksi rumah tinggal anti-boncos dengan
            gatekeeper termin & pengunci retensi otomatis.
          </p>

          {/* ROLE SEGMENTED SWITCHER */}
          <div className="pt-3 max-w-xs mx-auto">
            <div className="grid grid-cols-2 bg-indigo-900/40 p-1.5 rounded-2xl border border-white/20 backdrop-blur">
              <button
                onClick={() => setActiveRoleTab('OWNER')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  activeRoleTab === 'OWNER'
                    ? 'bg-white text-indigo-700 shadow-md'
                    : 'text-indigo-100 hover:text-white'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                Pemilik Rumah
              </button>
              <button
                onClick={() => setActiveRoleTab('MANDOR')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  activeRoleTab === 'MANDOR'
                    ? 'bg-white text-indigo-700 shadow-md'
                    : 'text-indigo-100 hover:text-white'
                }`}
              >
                <HardHat className="w-4 h-4" />
                Mandor Lapangan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PERSONA SELECTION CONTAINER */}
      <main className="max-w-md mx-auto px-4 -mt-8 space-y-4">
        {activeRoleTab === 'OWNER' ? (
          /* ==================== ROLE 1: PEMILIK RUMAH ==================== */
          <div className="space-y-3.5">
            <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Pilih Persona Pemilik Rumah
                </p>
                <p className="text-[11px] text-slate-500">
                  Setiap persona memiliki studi kasus & progres unik
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                4 Kasus Nyata
              </span>
            </div>

            <div className="space-y-3">
              {OWNER_PERSONAS.map((owner) => (
                <div
                  key={owner.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:border-indigo-300 transition space-y-3"
                >
                  {/* Top Profile Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <SafeImage
                          src={owner.avatarUrl}
                          alt={owner.name}
                          fallbackLabel={initialsOf(owner.name)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 leading-snug">
                          {owner.name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {owner.profession} • {owner.age} thn
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        owner.badgeType === 'GREEN'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : owner.badgeType === 'YELLOW'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {owner.badge}
                    </span>
                  </div>

                  {/* Project Details */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <p className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                      {owner.houseTitle}
                    </p>
                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-600 pt-0.5">
                      <span>{owner.specs}</span>
                      <span className="font-bold text-slate-900">
                        {formatRupiah(owner.contractBudget)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{owner.location}</span>
                      <span>• Pelaksana: {owner.assignedMandor}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    💡 <strong>Studi Kasus:</strong> {owner.description}
                  </p>

                  {/* Action Button */}
                  <button
                    onClick={() =>
                      onLogin(
                        'OWNER',
                        owner.id,
                        owner.scenarioId,
                        owner.name
                      )
                    }
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>Masuk sebagai {owner.name.split(' ')[0]} {owner.name.split(' ')[1]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ==================== ROLE 2: MANDOR LAPANGAN ==================== */
          <div className="space-y-3.5">
            <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Pilih Mandor Pelaksana Lapangan
                </p>
                <p className="text-[11px] text-slate-500">
                  Setiap mandor bertanggung jawab atas proyek & tukang tertentu
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                4 Mandor Siap
              </span>
            </div>

            <div className="space-y-3">
              {MANDOR_PERSONAS.map((mandor) => (
                <div
                  key={mandor.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:border-indigo-300 transition space-y-3"
                >
                  {/* Top Profile Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <SafeImage
                          src={mandor.avatarUrl}
                          alt={mandor.name}
                          fallbackLabel={initialsOf(mandor.name)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 leading-snug">
                          {mandor.name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Pengalaman {mandor.yearsExperience} thn • {mandor.specialty}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Project Site Card */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-slate-800 leading-snug">
                        🏗️ {mandor.assignedProjectName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-600">
                        Pemilik: <strong>{mandor.assignedOwnerName}</strong>
                      </span>
                      <span className="font-semibold text-indigo-700">
                        👷 {mandor.activeTukangCount} Tukang Aktif
                      </span>
                    </div>
                    <div className="pt-0.5">
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                          mandor.conditionType === 'GREEN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : mandor.conditionType === 'YELLOW'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {mandor.siteConditionBadge}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    ⚙️ <strong>Fokus Lapangan:</strong> {mandor.currentFocus}
                  </p>

                  {/* Action Button */}
                  <button
                    onClick={() =>
                      onLogin(
                        'MANDOR',
                        mandor.id,
                        mandor.scenarioId,
                        mandor.name
                      )
                    }
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <HardHat className="w-3.5 h-3.5 text-amber-400" />
                    <span>Buka Dasbor Mandor ({mandor.name})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOTTOM ADMIN PANEL CARD */}
        <div className="max-w-md mx-auto mt-6 px-1">
          <div className="p-4 rounded-2xl bg-white border-2 border-indigo-200 shadow-sm space-y-2.5 text-center">
            <div className="flex items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-bold">
                ⚙️
              </div>
              <h3 className="font-bold text-xs text-slate-900">
                Pengaturan Admin & Token LLM (OpenRouter)
              </h3>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Khusus pihak Admin: Masukkan OpenRouter API Key di sini agar fitur AI Vision inspeksi mandor aktif secara langsung.
            </p>
            <button
              onClick={() => setShowAdminModal(true)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-98"
            >
              ⚙️ Buka Panel Admin & Input Token
            </button>
          </div>
        </div>
      </main>

      <AdminSettingsModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
      />
    </div>
  );
}
