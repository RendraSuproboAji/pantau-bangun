'use client';

import React, { useEffect, useState } from 'react';
import {
  Home,
  Layers,
  Wallet,
  Wrench,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Camera,
  FileText,
  ShieldCheck,
  X,
  HardHat,
  UserCheck,
  Calculator,
  ArrowRight,
} from 'lucide-react';
import {
  EwsResult,
  MaterialUrgency,
  Project,
  UserRole,
  WeatherType,
} from '@/domain/types';
import {
  calculateStageClaimedProgress,
  calculateStageProgress,
  calculateTaskWbsMetrics,
} from '@/domain/progress-engine';
import { SCurveChart } from '@/components/charts/SCurveChart';
import { BudgetVsActualChart } from '@/components/charts/BudgetVsActualChart';
import { KpiMetricsGrid } from '@/components/charts/KpiMetricsGrid';
import { WorkerPayrollCard } from '@/components/mandor/WorkerPayrollCard';
import { MaterialRequisitionCard } from '@/components/mandor/MaterialRequisitionCard';
import { DailySiteLogCard } from '@/components/mandor/DailySiteLogCard';
import { MandorSiteSummaryCard } from '@/components/mandor/MandorSiteSummaryCard';
import { MaterialSelectionSheet } from '@/components/owner/MaterialSelectionSheet';
import { DailyStoryDigest } from '@/components/owner/DailyStoryDigest';
import { ScenarioId, SCENARIO_METAS } from '@/domain/scenario-presets';
import { LoginPage } from '@/components/auth/LoginPage';
import { OpnameCalculatorModal } from '@/components/mandor/OpnameCalculatorModal';
import { AdminSettingsModal } from '@/components/admin/AdminSettingsModal';

type NavTab = 'HOME' | 'WBS' | 'FINANCE' | 'COMPLAINT';

interface UserSession {
  role: UserRole;
  personaId: string;
  scenarioId: ScenarioId;
  personaName: string;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PantauBangunPage() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [isSessionLoaded, setIsSessionLoaded] = useState<boolean>(false);
  const [role, setRole] = useState<UserRole>('OWNER');
  const [activeTab, setActiveTab] = useState<NavTab>('HOME');
  const [financeSubTab, setFinanceSubTab] = useState<
    'TX' | 'TERMIN' | 'PAYROLL'
  >('TX');
  const [wbsViewMode, setWbsViewMode] = useState<'TREE' | 'SELECTION'>('TREE');
  const [showQuickModal, setShowQuickModal] = useState<boolean>(false);
  const [showOpnameModal, setShowOpnameModal] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [opnameTargetStageId, setOpnameTargetStageId] = useState<
    string | undefined
  >(undefined);
  const [opnameTargetTaskId, setOpnameTargetTaskId] = useState<
    string | undefined
  >(undefined);
  const [mandorQuickAction, setMandorQuickAction] = useState<
    'MENU' | 'MATERIAL_TX' | 'DAILY_LOG' | 'MATERIAL_SOS'
  >('MENU');
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>(
    {}
  );

  const [project, setProject] = useState<Project | null>(null);
  const [ews, setEws] = useState<EwsResult | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [wbsFilter, setWbsFilter] = useState<'ALL' | 'PENDING_REVIEW'>('ALL');

  const [matStageId, setMatStageId] = useState<string>('');
  const [matDesc, setMatDesc] = useState<string>('');
  const [matAmount, setMatAmount] = useState<string>('');
  const [receiptUrl, setReceiptUrl] = useState<string>('');
  const [deliveryUrl, setDeliveryUrl] = useState<string>('');

  const [defectTitle, setDefectTitle] = useState<string>('');
  const [defectArea, setDefectArea] = useState<string>('');

  async function fetchState() {
    const res = await fetch('/api/projects');
    const data = await res.json();
    setProject(data.project);
    setEws(data.ews);
    if (!matStageId && data.project.stages.length > 0) {
      const defaultStage = data.project.stages[2] ?? data.project.stages[0];
      setMatStageId(defaultStage.id);
      setExpandedStages({ [defaultStage.id]: true });
    }
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pantaubangun_user_session');
      if (saved) {
        const parsed = JSON.parse(saved) as UserSession;
        setSession(parsed);
        setRole(parsed.role);
      }
    } catch (e) {
      console.error(e);
    }
    setIsSessionLoaded(true);
    fetchState();
  }, []);

  async function handleLogin(
    selectedRole: UserRole,
    personaId: string,
    scenarioId: ScenarioId,
    personaName: string
  ) {
    const newSession: UserSession = {
      role: selectedRole,
      personaId,
      scenarioId,
      personaName,
    };
    setSession(newSession);
    setRole(selectedRole);
    try {
      localStorage.setItem(
        'pantaubangun_user_session',
        JSON.stringify(newSession)
      );
    } catch (e) {
      console.error(e);
    }
    await sendAction({ type: 'SWITCH_SCENARIO', scenarioId });
  }

  function handleLogout() {
    setSession(null);
    try {
      localStorage.removeItem('pantaubangun_user_session');
    } catch (e) {
      console.error(e);
    }
  }

  async function sendAction(payload: Record<string, unknown>) {
    setErrorBanner(null);
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorBanner(data.error || 'Terjadi kesalahan validasi');
      return false;
    }
    setProject(data.project);
    setEws(data.ews);
    return true;
  }

  async function handleRecordKasbon(workerId: string, amount: number) {
    await sendAction({ type: 'RECORD_WORKER_KASBON', workerId, amount });
  }

  async function handleUpdateAttendance(workerId: string, daysWorked: number) {
    await sendAction({
      type: 'UPDATE_WORKER_ATTENDANCE',
      workerId,
      daysWorked,
    });
  }

  async function handleSubmitSiteLog(
    weather: WeatherType,
    delayHours: number,
    batu: number,
    besi: number,
    kayu: number,
    kenek: number,
    note: string
  ) {
    await sendAction({
      type: 'SUBMIT_SITE_LOG',
      weather,
      delayHours,
      batu,
      besi,
      kayu,
      kenek,
      note,
    });
  }

  async function handleSubmitRequisition(
    materialName: string,
    quantity: number,
    uom: string,
    urgency: MaterialUrgency
  ) {
    await sendAction({
      type: 'SUBMIT_MATERIAL_REQUISITION',
      materialName,
      quantity,
      uom,
      urgency,
    });
  }

  async function handleApproveSelection(selectionId: string) {
    await sendAction({
      type: 'APPROVE_MATERIAL_SELECTION',
      selectionId,
    });
  }

  async function handleSubmitOpnameVolume(
    stageId: string,
    taskId: string,
    actualVolume: number,
    photoUrl: string
  ) {
    await sendAction({
      type: 'SUBMIT_MANDOR_OPNAME',
      stageId,
      taskId,
      actualVolume,
      photoUrl,
    });
  }

  function toggleStage(stageId: string) {
    setExpandedStages((prev) => ({
      ...prev,
      [stageId]: !prev[stageId],
    }));
  }

  if (!isSessionLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-slate-500 text-sm">
        Memuat PantauBangun...
      </div>
    );
  }

  if (!session) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (!project || !ews) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-slate-500 text-sm">
        Memuat data proyek...
      </div>
    );
  }

  const pendingWbsTasksCount = project.stages.reduce(
    (sum, s) =>
      sum + s.tasks.filter((t) => t.status === 'PENDING_REVIEW').length,
    0
  );
  const pendingTxCount = project.transactions.filter(
    (t) => t.status === 'PENDING'
  ).length;
  const openDefectCount = project.punchList.filter(
    (p) => p.status !== 'VERIFIED_CLOSED'
  ).length;

  const ewsPillStyles = {
    GREEN: 'bg-emerald-500/20 text-emerald-100 border-emerald-300/40',
    YELLOW: 'bg-amber-500/20 text-amber-100 border-amber-300/40',
    RED: 'bg-rose-500/30 text-rose-100 border-rose-300/50',
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-28 overflow-x-hidden">
      {/* BALE-INSPIRED CURVED HERO HEADER */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 text-white pt-4 pb-16 px-4 rounded-b-[2rem] shadow-md">
        <div className="max-w-lg mx-auto space-y-3">
          {/* Top App Bar: Brand + User Persona + Ganti Akun */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-extrabold text-sm">
                PB
              </div>
              <div>
                <p className="text-[11px] text-indigo-100 font-medium leading-none">
                  PantauBangun
                </p>
                <p className="text-[10px] font-bold tracking-wide text-white/90">
                  {project.contractType}
                </p>
              </div>
            </div>

            {/* Right: User Persona & Ganti Akun (Fits comfortably on all mobile screens) */}
            <div className="flex items-center gap-1.5 shrink min-w-0">
              <div className="flex items-center gap-1.5 bg-indigo-900/50 backdrop-blur py-1 px-2.5 rounded-full border border-white/20 text-xs min-w-0">
                {session.role === 'OWNER' ? (
                  <UserCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                ) : (
                  <HardHat className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                )}
                <span className="font-semibold text-white truncate max-w-[80px] sm:max-w-[120px] text-[11px]">
                  {session.personaName}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 text-[10px] font-bold text-white transition shadow-xs shrink-0 whitespace-nowrap border border-white/25"
                title="Ganti Akun / Logout"
              >
                Ganti Akun
              </button>
            </div>
          </div>

          {/* Greeting & Project Title */}
          <div className="pt-1">
            <p className="text-xs text-indigo-100">
              Selamat bertugas,{' '}
              <strong className="text-white">
                {session.personaName} ({session.role === 'OWNER' ? 'Pemilik Rumah' : 'Mandor Lapangan'})
              </strong>
            </p>
            <h1 className="text-base font-bold leading-snug line-clamp-1">
              {project.name}
            </h1>
          </div>
        </div>
      </div>

      {/* MAIN CONTAINER (Overlaps Curved Header like Bale / Gojek) */}
      <main className="max-w-lg mx-auto px-4 -mt-12 space-y-4">
        {/* FLOATING SUMMARY CARD (Always visible at top) */}
        <div className="bg-white rounded-2xl p-4 shadow-md border border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Plafon Anggaran RAB Akhir
              </p>
              <p className="text-lg font-extrabold text-slate-900">
                {formatRupiah(ews.finalBudgetCeiling)}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                ews.status === 'GREEN'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : ews.status === 'YELLOW'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              EWS: {ews.status}
            </span>
          </div>

          {/* Compact Dual Progress Bars */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                <span>Progres WBS</span>
                <span className="text-indigo-600">{ews.physicalProgress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
                  style={{ width: `${Math.min(100, ews.physicalProgress)}%` }}
                />
              </div>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                <span>Serapan Dana</span>
                <span className="text-emerald-600">
                  {ews.effectiveSpendPercentage}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all"
                  style={{
                    width: `${Math.min(100, ews.effectiveSpendPercentage)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {ews.message}
          </p>
        </div>

        {/* ERROR BANNER */}
        {/* Toast melayang di atas bottom nav & modal agar selalu terlihat di ponsel */}
        {errorBanner && (
          <div
            role="alert"
            data-testid="error-toast"
            className="fixed left-4 right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[70] max-w-lg mx-auto p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start justify-between gap-2 shadow-lg"
          >
            <span>⚠️  {errorBanner}</span>
            <button
              onClick={() => setErrorBanner(null)}
              aria-label="Tutup pesan"
              className="text-rose-500 font-bold px-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* ==================== TAB 1: BERANDA (HOME) ==================== */}
        {activeTab === 'HOME' && (
          <div className="space-y-4">
            {/* Owner Visual Highlight: Daily Story Digest */}
            {role === 'OWNER' && (
              <DailyStoryDigest stories={project.dailyStories || []} />
            )}

            {/* Mandor Field Metrics Summary Card */}
            {role === 'MANDOR' && (
              <MandorSiteSummaryCard
                logs={project.siteLogs || []}
                requisitions={project.materialRequisitions || []}
                onOpenDailyLog={() => {
                  setMandorQuickAction('DAILY_LOG');
                  setShowQuickModal(true);
                }}
                onOpenMaterialSos={() => {
                  setMandorQuickAction('MATERIAL_SOS');
                  setShowQuickModal(true);
                }}
              />
            )}

            {/* 2x2 Modern Fintech KPI EVM Grid */}
            <KpiMetricsGrid
              physicalProgress={ews.physicalProgress}
              ews={ews}
              project={project}
            />

            {/* Interactive S-Curve (Kurva S) Recharts Component */}
            <SCurveChart currentProgress={ews.physicalProgress} />

            {/* Action Notification Card (Like Bale's Transaksi BulananKu) */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Tugas & Verifikasi Menunggu
                </span>
                <button
                  onClick={() => setActiveTab('WBS')}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Lihat WBS &gt;
                </button>
              </div>

              {pendingWbsTasksCount === 0 &&
              pendingTxCount === 0 &&
              openDefectCount === 0 ? (
                <p className="text-xs text-slate-500 py-1">
                  Semua laporan progres dan nota sudah terverifikasi.
                </p>
              ) : (
                <div className="space-y-2 pt-1">
                  {pendingWbsTasksCount > 0 && (
                    <button
                      onClick={() => {
                        setWbsFilter('PENDING_REVIEW');
                        setActiveTab('WBS');
                      }}
                      className="w-full p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-left text-xs"
                    >
                      <span className="font-medium text-amber-900">
                        <span className="font-medium text-amber-900">⏳ {pendingWbsTasksCount} Opname WBS menunggu cek Owner</span>
                      </span>
                      <span className="font-bold text-amber-700">Buka &gt;</span>
                    </button>
                  )}
                  {pendingTxCount > 0 && (
                    <button
                      onClick={() => {
                        setFinanceSubTab('TX');
                        setActiveTab('FINANCE');
                      }}
                      className="w-full p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between text-left text-xs"
                    >
                      <span className="font-medium text-indigo-900">
                        🧾 {pendingTxCount} Nota Material menunggu persetujuan
                      </span>
                      <span className="font-bold text-indigo-700">Cek &gt;</span>
                    </button>
                  )}
                  {openDefectCount > 0 && (
                    <button
                      onClick={() => setActiveTab('COMPLAINT')}
                      className="w-full p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-left text-xs"
                    >
                      <span className="font-medium text-rose-900">
                        🛠️  {openDefectCount} Komplain (Punch List) belum ditutup
                      </span>
                      <span className="font-bold text-rose-700">Lihat &gt;</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Rounded Icon Menu Grid (Like Gojek / Bale by BTN) */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <p className="text-xs font-bold text-slate-800 mb-3">
                Menu Pintasan Proyek
              </p>
              <div className="grid grid-cols-4 gap-2 text-center">
                <button
                  onClick={() => {
                    setWbsFilter('ALL');
                    setActiveTab('WBS');
                  }}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition relative"
                >
                  {pendingWbsTasksCount > 0 && (
                    <span className="absolute top-1 right-3 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {pendingWbsTasksCount}
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700">
                    Pohon WBS
                  </span>
                </button>

                <button
                  onClick={() => {
                    setFinanceSubTab('TX');
                    setActiveTab('FINANCE');
                  }}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition relative"
                >
                  {pendingTxCount > 0 && (
                    <span className="absolute top-1 right-3 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {pendingTxCount}
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700">
                    Nota & Kas
                  </span>
                </button>

                <button
                  onClick={() => {
                    setFinanceSubTab('TERMIN');
                    setActiveTab('FINANCE');
                  }}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition"
                >
                  <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700">
                    Termin
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('COMPLAINT')}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 transition relative"
                >
                  {openDefectCount > 0 && (
                    <span className="absolute top-1 right-3 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {openDefectCount}
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-700">
                    Komplain
                  </span>
                </button>
              </div>

              {/* Admin Panel Quick Link */}
              <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-sm">⚙️</span>
                  <div>
                    <span className="font-bold text-slate-800 block text-[11px]">
                      Pengaturan Admin & Token LLM
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      Konfigurasi OpenRouter terpusat
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowAdminModal(true)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold shadow-xs transition"
                >
                  Buka &gt;
                </button>
              </div>
            </div>

            {/* Ringkasan Cepat Tahapan WBS di Beranda */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">
                  Ringkasan 7 Tahapan Konstruksi
                </p>
                <button
                  onClick={() => setActiveTab('WBS')}
                  className="text-xs text-indigo-600 font-semibold"
                >
                  Detail WBS &gt;
                </button>
              </div>
              <div className="space-y-2">
                {project.stages.map((st) => {
                  const pct = calculateStageProgress(st);
                  const claimed = calculateStageClaimedProgress(st);
                  return (
                    <div
                      key={st.id}
                      onClick={() => {
                        setExpandedStages((prev) => ({ ...prev, [st.id]: true }));
                        setActiveTab('WBS');
                      }}
                      className="cursor-pointer p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-indigo-600">
                            {st.wbsCode}
                          </span>
                          <span className="font-medium text-slate-800 truncate">
                            {st.name}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {claimed > pct && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Klaim {claimed}%
                          </span>
                        )}
                        <span className="font-bold text-slate-700">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: POHON WBS (ACCORDION) ==================== */}
        {activeTab === 'WBS' && (
          <div className="space-y-3">
            {role === 'OWNER' && (
              <div className="grid grid-cols-2 bg-white p-1 rounded-xl shadow-sm border border-slate-100 text-xs font-semibold">
                <button
                  onClick={() => setWbsViewMode('TREE')}
                  className={`py-2 rounded-lg transition ${
                    wbsViewMode === 'TREE'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  🌳 Pohon WBS SNI
                </button>
                <button
                  onClick={() => setWbsViewMode('SELECTION')}
                  className={`py-2 rounded-lg transition ${
                    wbsViewMode === 'SELECTION'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  🎨 Katalog Material ({project.materialSelections?.length || 0})
                </button>
              </div>
            )}

            {wbsViewMode === 'SELECTION' && role === 'OWNER' ? (
              <MaterialSelectionSheet
                selections={project.materialSelections || []}
                onApproveSelection={handleApproveSelection}
              />
            ) : (
              <>
                <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-sm text-slate-900">
                      🌳 Struktur WBS & Opname Task
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Ketuk tahapan untuk membuka rincian task SNI/PUPR
                    </p>
                  </div>
                  <div className="flex gap-1.5 text-xs shrink-0">
                    <button
                      onClick={() => setWbsFilter('ALL')}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        wbsFilter === 'ALL'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Semua
                    </button>
                    <button
                      onClick={() => setWbsFilter('PENDING_REVIEW')}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        wbsFilter === 'PENDING_REVIEW'
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Dicek ({pendingWbsTasksCount})
                    </button>
                  </div>
                </div>

            {project.stages.map((stage) => {
              const visibleTasks =
                wbsFilter === 'ALL'
                  ? stage.tasks
                  : stage.tasks.filter((t) => t.status === 'PENDING_REVIEW');
              if (visibleTasks.length === 0) return null;

              const verifiedStagePct = calculateStageProgress(stage);
              const claimedStagePct = calculateStageClaimedProgress(stage);
              const isOpen =
                wbsFilter === 'PENDING_REVIEW' || !!expandedStages[stage.id];

              return (
                <div
                  key={stage.id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
                >
                  {/* Accordion Header */}
                  <button
                    onClick={() => toggleStage(stage.id)}
                    className="w-full p-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-mono text-[11px] font-bold">
                          {stage.wbsCode}
                        </span>
                        <span className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {stage.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Bobot RAB: {stage.weightPercentage}% •{' '}
                        {formatRupiah(stage.allocatedBudget)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <span className="block text-xs font-extrabold text-emerald-700">
                          {verifiedStagePct}%
                        </span>
                        {claimedStagePct > verifiedStagePct && (
                          <span className="block text-[10px] font-bold text-amber-600">
                            Klaim {claimedStagePct}%
                          </span>
                        )}
                      </div>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Accordion Body */}
                  {isOpen && (
                    <div className="divide-y divide-slate-100 border-t border-slate-100">
                      {visibleTasks.map((task) => {
                        const metrics = calculateTaskWbsMetrics(stage, task);
                        const claimedPct =
                          task.pendingMandorProgress !== undefined
                            ? task.pendingMandorProgress
                            : task.progressPercentage;
                        const isPending = task.status === 'PENDING_REVIEW';

                        return (
                          <div
                            key={task.id}
                            className={`p-3.5 space-y-2 text-xs ${
                              isPending ? 'bg-amber-50/60' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 font-mono font-bold text-[11px]">
                                    {task.wbsCode}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px] border border-indigo-200">
                                    {task.ahspCode}
                                  </span>
                                </div>
                                <p className="font-semibold text-slate-900 text-xs sm:text-sm">
                                  {task.title}
                                </p>
                              </div>

                              {isPending ? (
                                <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-bold text-[10px]">
                                  Klaim {claimedPct}%
                                </span>
                              ) : (
                                <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                                  {task.progressPercentage}%
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                              <span>
                                Vol BoQ:{' '}
                                <strong>
                                  {task.actualVolume}/{task.plannedVolume}{' '}
                                  {task.uom}
                                </strong>
                              </span>
                              <span>
                                Earned:{' '}
                                <strong className="text-emerald-700">
                                  {metrics.earnedWeightPct}%
                                </strong>{' '}
                                / {metrics.projectWeightPct}%
                              </span>
                            </div>

                            {/* Stacked 2-Stage Progress Bar */}
                            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden relative">
                              {claimedPct > task.progressPercentage && (
                                <div
                                  className="h-full bg-amber-400 absolute left-0 top-0 transition-all"
                                  style={{
                                    width: `${Math.min(100, claimedPct)}%`,
                                  }}
                                />
                              )}
                              <div
                                className="h-full bg-emerald-600 relative z-10 transition-all"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    task.progressPercentage
                                  )}%`,
                                }}
                              />
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              {task.latestPhotoUrl ? (
                                <a
                                  href={task.latestPhotoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[11px] text-indigo-600 underline font-medium"
                                >
                                  Lihat Foto Bukti
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400">
                                  Belum ada foto
                                </span>
                              )}

                              <div className="flex gap-1.5 items-center">
                                {role === 'MANDOR' ? (
                                  <button
                                    onClick={() => {
                                      setOpnameTargetStageId(stage.id);
                                      setOpnameTargetTaskId(task.id);
                                      setShowOpnameModal(true);
                                    }}
                                    className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl font-bold text-[11px] flex items-center gap-1.5 shadow-sm transition active:scale-95"
                                  >
                                    <Calculator className="w-3.5 h-3.5 text-indigo-200" />
                                    <span>📏 Hitung Opname & AI</span>
                                  </button>
                                ) : (
                                  isPending && (
                                    <button
                                      onClick={() =>
                                        sendAction({
                                          type: 'VERIFY_MANDOR_OPNAME',
                                          stageId: stage.id,
                                          taskId: task.id,
                                        })
                                      }
                                      className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-semibold text-[11px] shadow-sm"
                                    >
                                      ✓ Setujui Opname ({claimedPct}%)
                                    </button>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
              </>
            )}
          </div>
        )}

        {/* ==================== TAB 3: KEUANGAN (NOTA & TERMIN) ==================== */}
        {activeTab === 'FINANCE' && (
          <div className="space-y-3">
            {/* Horizontal Bar Chart (RAB vs Realisasi Kas per Tahap WBS) */}
            <BudgetVsActualChart
              stages={project.stages}
              transactions={project.transactions}
            />

            {/* Segmented Pill Control */}
            <div className="grid grid-cols-3 bg-white p-1 rounded-xl shadow-sm border border-slate-100 text-xs font-semibold">
              <button
                onClick={() => setFinanceSubTab('TX')}
                className={`py-2 rounded-lg transition text-center truncate ${
                  financeSubTab === 'TX'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                🧾 Kas ({project.transactions.length})
              </button>
              <button
                onClick={() => setFinanceSubTab('TERMIN')}
                className={`py-2 rounded-lg transition text-center truncate ${
                  financeSubTab === 'TERMIN'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                📑 Termin ({project.termins.length})
              </button>
              <button
                onClick={() => setFinanceSubTab('PAYROLL')}
                className={`py-2 rounded-lg transition text-center truncate ${
                  financeSubTab === 'PAYROLL'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                👷 Upah ({project.workers?.length || 0})
              </button>
            </div>

            {financeSubTab === 'TX' && (
              <div className="space-y-2.5">
                {project.transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 mr-1.5">
                          {tx.txType}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {tx.description}
                        </span>
                      </div>
                      <span className="font-extrabold text-slate-900 shrink-0">
                        {formatRupiah(tx.amount)}
                      </span>
                    </div>

                    {tx.txType === 'MATERIAL' && (
                      <div className="flex flex-wrap gap-3 text-[11px] text-indigo-600 underline">
                        <a
                          href={tx.receiptPhotoUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          [Foto 1: Nota Toko]
                        </a>
                        <a
                          href={tx.deliveryPhotoUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          [Foto 2: Barang Tiba]
                        </a>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500">
                        Status: <strong>{tx.status}</strong>
                      </span>
                      {role === 'OWNER' && tx.status === 'PENDING' && (
                        <div className="flex gap-1.5">
                          <button
                            onClick={() =>
                              sendAction({
                                type: 'REVIEW_TX',
                                txId: tx.id,
                                decision: 'APPROVED',
                              })
                            }
                            className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-semibold"
                          >
                            Setujui
                          </button>
                          <button
                            onClick={() =>
                              sendAction({
                                type: 'REVIEW_TX',
                                txId: tx.id,
                                decision: 'NEEDS_REVISION',
                                revisionNote: 'Foto kurang jelas',
                              })
                            }
                            className="px-2.5 py-1 bg-amber-500 text-white rounded-lg font-semibold"
                          >
                            Revisi
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {financeSubTab === 'TERMIN' && (
              <div className="space-y-3">
                <div className="space-y-2.5">
                  {project.termins.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="font-bold text-slate-900">{t.name}</p>
                        <p className="text-slate-500">
                          {formatRupiah(t.amount)} • Status:{' '}
                          <strong>{t.status}</strong>
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        {t.status === 'PENDING_APPROVAL' && role === 'OWNER' ? (
                          <>
                            <button
                              onClick={() =>
                                sendAction({
                                  type: 'APPROVE_TERMIN',
                                  terminId: t.id,
                                })
                              }
                              className="whitespace-nowrap px-2.5 py-1.5 bg-emerald-600 text-white rounded-xl font-semibold"
                            >
                              Bayar Lunas
                            </button>
                            <button
                              onClick={() =>
                                sendAction({
                                  type: 'REJECT_TERMIN',
                                  terminId: t.id,
                                })
                              }
                              className="whitespace-nowrap px-2.5 py-1.5 bg-rose-100 text-rose-700 rounded-xl font-semibold"
                            >
                              Tolak
                            </button>
                          </>
                        ) : t.status === 'PAID' ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                            ✓ Lunas
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              sendAction({
                                type: 'CLAIM_TERMIN',
                                terminId: t.id,
                              })
                            }
                            className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-semibold ${
                              t.status === 'CLAIMABLE'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-white text-slate-500 border border-slate-300'
                            }`}
                          >
                            {t.status === 'CLAIMABLE' ? 'Ajukan Klaim' : '🔒 Uji Klaim'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Addendum / Change Orders */}
                {project.changeOrders.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200/70">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                      Addendum / Kerja Tambah-Kurang ({project.changeOrders.length})
                    </h3>
                    {project.changeOrders.map((co) => (
                      <div
                        key={co.id}
                        className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="font-bold text-slate-900">{co.title}</p>
                          <p className="text-slate-500">
                            {co.costDelta >= 0 ? '+' : ''}
                            {formatRupiah(co.costDelta)} •{' '}
                            {co.scheduleDaysDelta >= 0 ? '+' : ''}
                            {co.scheduleDaysDelta} hari • Status:{' '}
                            <strong>{co.status}</strong>
                          </p>
                        </div>
                        {co.status === 'PROPOSED' && role === 'OWNER' && (
                          <div className="shrink-0 flex items-center gap-1.5">
                            <button
                              onClick={() =>
                                sendAction({
                                  type: 'APPROVE_CHANGE_ORDER',
                                  changeOrderId: co.id,
                                })
                              }
                              className="whitespace-nowrap px-2.5 py-1.5 bg-emerald-600 text-white rounded-xl font-semibold"
                            >
                              Setujui
                            </button>
                            <button
                              onClick={() =>
                                sendAction({
                                  type: 'REJECT_CHANGE_ORDER',
                                  changeOrderId: co.id,
                                })
                              }
                              className="whitespace-nowrap px-2.5 py-1.5 bg-rose-100 text-rose-700 rounded-xl font-semibold"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {financeSubTab === 'PAYROLL' && (
              <WorkerPayrollCard
                workers={project.workers || []}
                onRecordKasbon={handleRecordKasbon}
                onUpdateAttendance={handleUpdateAttendance}
              />
            )}
          </div>
        )}

        {/* ==================== TAB 4: KOMPLAIN (PUNCH LIST) ==================== */}
        {activeTab === 'COMPLAINT' && (
          <div className="space-y-3">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
              <div>
                <h2 className="font-bold text-sm text-slate-900">
                  🛠️  Daftar Komplain & Pengunci Retensi 5%
                </h2>
                <p className="text-[11px] text-slate-500">
                  Dana retensi otomatis terkunci selama masih ada komplain aktif
                </p>
              </div>

              {role === 'OWNER' && (
                <div className="flex flex-col gap-2 text-xs pt-1">
                  <input
                    type="text"
                    value={defectTitle}
                    onChange={(e) => setDefectTitle(e.target.value)}
                    placeholder="Temuan cacat (mis: Keramik kopong)"
                    className="w-full border rounded-xl p-2.5"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={defectArea}
                      onChange={(e) => setDefectArea(e.target.value)}
                      placeholder="Lokasi ruang (mis: KM Utama)"
                      className="flex-1 min-w-0 border rounded-xl p-2.5"
                    />
                    <button
                      onClick={() => {
                        if (!defectTitle) return;
                        sendAction({
                          type: 'CREATE_PUNCH_ITEM',
                          stageId: (
                            project.stages[6] ?? project.stages[0]
                          ).id,
                          title: defectTitle,
                          areaLocation: defectArea || 'Area Umum',
                          defectPhotoUrl: 'https://img.test/defect.webp',
                        });
                        setDefectTitle('');
                        setDefectArea('');
                      }}
                      className="shrink-0 px-4 py-2.5 bg-rose-600 text-white rounded-xl font-semibold"
                    >
                      + Komplain
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-1 text-xs">
                {project.punchList.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 text-center text-slate-500">
                    Belum ada tiket komplain aktif.
                  </div>
                ) : (
                  project.punchList.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-slate-50 border flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 break-words">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.areaLocation} • Status:{' '}
                          <strong>{item.status}</strong>
                        </p>
                        {item.fixedPhotoUrl && (
                          <a
                            href={item.fixedPhotoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-indigo-600 underline font-medium"
                          >
                            Lihat foto perbaikan
                          </a>
                        )}
                      </div>
                      {role === 'MANDOR' && item.status === 'OPEN' && (
                        <button
                          onClick={() =>
                            sendAction({
                              type: 'SUBMIT_PUNCH_FIX',
                              punchId: item.id,
                              fixedPhotoUrl:
                                'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
                            })
                          }
                          className="shrink-0 px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-semibold"
                        >
                          Upload Perbaikan
                        </button>
                      )}
                      {role === 'OWNER' && item.status === 'OPEN' && (
                        <span className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-semibold text-[11px]">
                          Menunggu perbaikan
                        </span>
                      )}
                      {role === 'OWNER' &&
                        item.status === 'FIXED_BY_CONTRACTOR' && (
                          <button
                            onClick={() =>
                              sendAction({
                                type: 'VERIFY_PUNCH_ITEM',
                                punchId: item.id,
                              })
                            }
                            className="shrink-0 px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-semibold"
                          >
                            Verifikasi Selesai
                          </button>
                        )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== QUICK INPUT MODAL (CENTER BUTTON) ==================== */}
      {showQuickModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900">
                {role === 'MANDOR'
                  ? mandorQuickAction === 'MATERIAL_TX'
                    ? '🧾 Catat Nota Belanja Material'
                    : mandorQuickAction === 'DAILY_LOG'
                    ? '👷 Lapor Presensi & Cuaca Harian'
                    : mandorQuickAction === 'MATERIAL_SOS'
                    ? '📦 Ajukan Permintaan Material SOS'
                    : '👷 Pelaporan Lapangan Mandor'
                  : '🏠 Tambah Komplain / Cek Cepat'}
              </h3>
              <button
                onClick={() => {
                  setShowQuickModal(false);
                  setMandorQuickAction('MENU');
                }}
                aria-label="Tutup"
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {role === 'MANDOR' ? (
              mandorQuickAction === 'MENU' ? (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-600 font-medium">
                    Pilih jenis pelaporan lapangan hari ini:
                  </p>

                  {/* Option 1: Opname Fisik Proyek (Volume & AI) */}
                  <button
                    onClick={() => {
                      setShowQuickModal(false);
                      setOpnameTargetStageId(undefined);
                      setOpnameTargetTaskId(undefined);
                      setShowOpnameModal(true);
                    }}
                    className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50 via-blue-50 to-white border-2 border-indigo-200 hover:border-indigo-500 transition-all shadow-xs group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                          📏
                        </div>
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-indigo-950 group-hover:text-indigo-600 transition">
                            Lapor Opname Fisik Proyek
                          </h4>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full mt-0.5">
                            Hitung Volume BoQ + AI Vision (VLM)
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition" />
                    </div>
                  </button>

                  {/* Option 2: Belanja Material (2 Foto Wajib) */}
                  <button
                    onClick={() => setMandorQuickAction('MATERIAL_TX')}
                    className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-white border-2 border-emerald-200 hover:border-emerald-500 transition-all shadow-xs group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                          🧾
                        </div>
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-emerald-950 group-hover:text-emerald-700 transition">
                            Catat Belanja Material
                          </h4>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full mt-0.5">
                            Wajib 2 Foto Bukti (Nota + Material Tiba)
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-500 group-hover:translate-x-1 transition" />
                    </div>
                  </button>

                  {/* Option 3: Lapor Presensi & Cuaca Harian */}
                  <button
                    onClick={() => setMandorQuickAction('DAILY_LOG')}
                    className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-br from-blue-50 via-sky-50 to-white border-2 border-blue-200 hover:border-blue-500 transition-all shadow-xs group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                          👷
                        </div>
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-blue-950 group-hover:text-blue-700 transition">
                            Lapor Presensi & Cuaca Harian
                          </h4>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full mt-0.5">
                            Tally Tukang (Batu, Besi, Kayu, Kenek)
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-blue-500 group-hover:translate-x-1 transition" />
                    </div>
                  </button>

                  {/* Option 4: Permintaan Material SOS */}
                  <button
                    onClick={() => setMandorQuickAction('MATERIAL_SOS')}
                    className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-white border-2 border-amber-200 hover:border-amber-500 transition-all shadow-xs group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-base shadow-sm">
                          📦
                        </div>
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-amber-950 group-hover:text-amber-700 transition">
                            Permintaan Material SOS
                          </h4>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full mt-0.5">
                            Stok Tipis (Semen, Pasir, Bata, Besi)
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition" />
                    </div>
                  </button>

                  {/* Dedicated Admin Panel Access */}
                  <div className="pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setShowQuickModal(false);
                        setShowAdminModal(true);
                      }}
                      className="w-full p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-between shadow-xs transition"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">⚙️</span>
                        <div className="text-left">
                          <span className="block text-xs font-bold">
                            Panel Admin & Token LLM (OpenRouter)
                          </span>
                          <span className="block text-[10px] text-slate-400 font-normal">
                            Konfigurasi API Key VLM terpusat
                          </span>
                        </div>
                      </div>
                      <span className="text-amber-400 text-xs font-semibold">Buka &gt;</span>
                    </button>
                  </div>
                </div>
              ) : mandorQuickAction === 'MATERIAL_TX' ? (
                <div className="space-y-3 text-xs">
                  <button
                    onClick={() => setMandorQuickAction('MENU')}
                    className="text-xs text-indigo-600 font-bold flex items-center gap-1 hover:underline"
                  >
                    ← Kembali ke Pilihan Pelaporan
                  </button>

                  <div>
                    <label className="block font-semibold mb-1">
                      Pilih Tahapan WBS
                    </label>
                    <select
                      value={matStageId}
                      onChange={(e) => setMatStageId(e.target.value)}
                      className="w-full border rounded-xl p-2.5"
                    >
                      {project.stages.map((s) => (
                        <option key={s.id} value={s.id}>
                          WBS {s.wbsCode} - {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Rincian Material
                    </label>
                    <input
                      type="text"
                      value={matDesc}
                      onChange={(e) => setMatDesc(e.target.value)}
                      placeholder="Contoh: 50 Sak Semen & Pasir"
                      className="w-full border rounded-xl p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Nominal Nota (Rp)
                    </label>
                    <input
                      type="number"
                      value={matAmount}
                      onChange={(e) => setMatAmount(e.target.value)}
                      placeholder="3500000"
                      className="w-full border rounded-xl p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Foto 1: Struk / Nota Toko (Wajib)
                    </label>
                    <input
                      type="text"
                      value={receiptUrl}
                      onChange={(e) => setReceiptUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full border rounded-xl p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Foto 2: Material Tiba di Proyek (Wajib)
                    </label>
                    <input
                      type="text"
                      value={deliveryUrl}
                      onChange={(e) => setDeliveryUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full border rounded-xl p-2.5"
                    />
                  </div>
                  <button
                    onClick={async () => {
                      const ok = await sendAction({
                        type: 'SUBMIT_MATERIAL_TX',
                        stageId: matStageId,
                        description: matDesc,
                        amount: Number(matAmount),
                        receiptPhotoUrl: receiptUrl,
                        deliveryPhotoUrl: deliveryUrl,
                      });
                      if (ok) {
                        setShowQuickModal(false);
                        setMandorQuickAction('MENU');
                        setActiveTab('FINANCE');
                      }
                    }}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition"
                  >
                    Kirim Pengeluaran Material
                  </button>
                </div>
              ) : mandorQuickAction === 'DAILY_LOG' ? (
                <div className="space-y-3 text-xs">
                  <button
                    onClick={() => setMandorQuickAction('MENU')}
                    className="text-xs text-indigo-600 font-bold flex items-center gap-1 hover:underline mb-1"
                  >
                    ← Kembali ke Pilihan Pelaporan
                  </button>
                  <DailySiteLogCard
                    logs={project.siteLogs || []}
                    onSubmitLog={async (...args) => {
                      await handleSubmitSiteLog(...args);
                      setShowQuickModal(false);
                      setMandorQuickAction('MENU');
                    }}
                  />
                </div>
              ) : mandorQuickAction === 'MATERIAL_SOS' ? (
                <div className="space-y-3 text-xs">
                  <button
                    onClick={() => setMandorQuickAction('MENU')}
                    className="text-xs text-indigo-600 font-bold flex items-center gap-1 hover:underline mb-1"
                  >
                    ← Kembali ke Pilihan Pelaporan
                  </button>
                  <MaterialRequisitionCard
                    requisitions={project.materialRequisitions || []}
                    onSubmitRequisition={async (...args) => {
                      await handleSubmitRequisition(...args);
                      setShowQuickModal(false);
                      setMandorQuickAction('MENU');
                    }}
                  />
                </div>
              ) : null
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-slate-600">
                  Pilih tindakan cepat Pemilik Rumah:
                </p>
                <button
                  onClick={() => {
                    setShowQuickModal(false);
                    setWbsFilter('PENDING_REVIEW');
                    setActiveTab('WBS');
                  }}
                  className="w-full p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between font-semibold text-amber-900"
                >
                  <span>🌳 Verifikasi Opname WBS ({pendingWbsTasksCount})</span>
                  <span>Buka &gt;</span>
                </button>
                <button
                  onClick={() => {
                    setShowQuickModal(false);
                    setActiveTab('COMPLAINT');
                  }}
                  className="w-full p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between font-semibold text-rose-900"
                >
                  <span>🛠️ Tambah Tiket Komplain (Punch List)</span>
                  <span>Buka &gt;</span>
                </button>
                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setShowQuickModal(false);
                      setShowAdminModal(true);
                    }}
                    className="w-full p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-between shadow-xs transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">⚙️</span>
                      <div className="text-left">
                        <span className="block text-xs font-bold">
                          Panel Admin & Token LLM (OpenRouter)
                        </span>
                        <span className="block text-[10px] text-slate-400 font-normal">
                          Konfigurasi API Key VLM terpusat
                        </span>
                      </div>
                    </div>
                    <span className="text-amber-400 text-xs font-semibold">Buka &gt;</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MANDOR OPNAME & AI VISION MODAL ==================== */}
      {showOpnameModal && project && (
        <OpnameCalculatorModal
          project={project}
          initialStageId={opnameTargetStageId}
          initialTaskId={opnameTargetTaskId}
          onClose={() => setShowOpnameModal(false)}
          onSubmitOpname={handleSubmitOpnameVolume}
        />
      )}

      {/* ==================== ADMIN SETTINGS & TOKEN MODAL ==================== */}
      <AdminSettingsModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
      />

      {/* ==================== BALE-STYLE FIXED BOTTOM NAVIGATION BAR ==================== */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="max-w-lg mx-auto grid grid-cols-5 items-center h-16 px-2">
          {/* Tab 1: Beranda */}
          <button
            onClick={() => setActiveTab('HOME')}
            className={`flex flex-col items-center justify-center gap-1 py-1 relative ${
              activeTab === 'HOME' ? 'text-indigo-600 font-bold' : 'text-slate-400'
            }`}
          >
            {activeTab === 'HOME' && (
              <span className="absolute -top-1 w-8 h-1 rounded-full bg-indigo-600" />
            )}
            <Home className="w-5 h-5" />
            <span className="text-[10px]">Beranda</span>
          </button>

          {/* Tab 2: WBS */}
          <button
            onClick={() => setActiveTab('WBS')}
            className={`flex flex-col items-center justify-center gap-1 py-1 relative ${
              activeTab === 'WBS' ? 'text-indigo-600 font-bold' : 'text-slate-400'
            }`}
          >
            {activeTab === 'WBS' && (
              <span className="absolute -top-1 w-8 h-1 rounded-full bg-indigo-600" />
            )}
            {pendingWbsTasksCount > 0 && (
              <span className="absolute top-0.5 right-4 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                {pendingWbsTasksCount}
              </span>
            )}
            <Layers className="w-5 h-5" />
            <span className="text-[10px]">WBS</span>
          </button>

          {/* Center Raised Action Button (Bale QRIS Style) */}
          <div className="flex flex-col items-center justify-center">
            <button
              onClick={() => {
                setMandorQuickAction('MENU');
                setShowQuickModal(true);
              }}
              className="-mt-7 w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-700 to-blue-500 text-white shadow-lg ring-4 ring-white flex flex-col items-center justify-center active:scale-95 transition"
            >
              {role === 'MANDOR' ? (
                <Camera className="w-5 h-5" />
              ) : (
                <Plus className="w-6 h-6" />
              )}
              <span className="text-[9px] font-bold leading-none mt-0.5">
                {role === 'MANDOR' ? 'Lapor' : 'Aksi'}
              </span>
            </button>
          </div>

          {/* Tab 3: Keuangan */}
          <button
            onClick={() => setActiveTab('FINANCE')}
            className={`flex flex-col items-center justify-center gap-1 py-1 relative ${
              activeTab === 'FINANCE'
                ? 'text-indigo-600 font-bold'
                : 'text-slate-400'
            }`}
          >
            {activeTab === 'FINANCE' && (
              <span className="absolute -top-1 w-8 h-1 rounded-full bg-indigo-600" />
            )}
            {pendingTxCount > 0 && (
              <span className="absolute top-0.5 right-4 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                {pendingTxCount}
              </span>
            )}
            <Wallet className="w-5 h-5" />
            <span className="text-[10px]">Keuangan</span>
          </button>

          {/* Tab 4: Komplain */}
          <button
            onClick={() => setActiveTab('COMPLAINT')}
            className={`flex flex-col items-center justify-center gap-1 py-1 relative ${
              activeTab === 'COMPLAINT'
                ? 'text-indigo-600 font-bold'
                : 'text-slate-400'
            }`}
          >
            {activeTab === 'COMPLAINT' && (
              <span className="absolute -top-1 w-8 h-1 rounded-full bg-indigo-600" />
            )}
            {openDefectCount > 0 && (
              <span className="absolute top-0.5 right-4 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                {openDefectCount}
              </span>
            )}
            <Wrench className="w-5 h-5" />
            <span className="text-[10px]">Komplain</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
