import {
  Project,
  ConstructionStage,
  PaymentTermin,
  FinancialTx,
  PunchListItem,
  WorkerAttendance,
  DailySiteLog,
  MaterialRequisition,
  MaterialSelectionItem,
  DailyStory,
} from './types';
import { createDefaultStages } from './templates';

export type ScenarioId =
  | 'ON_TRACK'
  | 'WEATHER_DELAY'
  | 'COST_OVERRUN'
  | 'RETENTION_LOCKED';

export interface ScenarioMeta {
  id: ScenarioId;
  name: string;
  badge: string;
  tagline: string;
  ewsTarget: 'GREEN' | 'YELLOW' | 'RED';
  description: string;
  highlights: string[];
}

export const SCENARIO_METAS: ScenarioMeta[] = [
  {
    id: 'ON_TRACK',
    name: '1. On-Track & Sehat',
    badge: '🟢 EWS Hijau',
    tagline: 'Pondasi & Struktur Bawah (Grand Galaxy Bekasi)',
    ewsTarget: 'GREEN',
    description:
      'Proyek baru berjalan 4 minggu, progres fisik 20% melampaui kurva rencana. Termin 1 siap diklaim, kasbon pekerja tertib.',
    highlights: [
      'Progres fisik 20% (Tahap 1 & 2 selesai 100%)',
      'Termin 1 (Rp 144 Jt) status CLAIMABLE',
      'EWS Green (SPI 1.08, CPI 1.03)',
      'Tukang aktif lengkap & cuaca cerah',
    ],
  },
  {
    id: 'WEATHER_DELAY',
    name: '2. Terlambat Cuaca & SOS',
    badge: '🟡 EWS Kuning/Merah',
    tagline: 'Struktur Plat Dak Lantai 2 (Villa Serpong)',
    ewsTarget: 'RED',
    description:
      'Curah hujan ekstrem selama 12 hari menunda pengecoran plat lantai 2. SPI anjlok ke 0.78, stok semen menipis (Material SOS aktif).',
    highlights: [
      'Progres fisik 32% tertinggal dari rencana 45% (Deviasi -13%)',
      'Log cuaca hujan lebat & 24 jam kerja tertunda',
      'Permintaan Semen Portland 50 sak mendesak (SOS Hari Ini)',
      'EWS Alert: Jadwal Kritis (SPI < 0.85)',
    ],
  },
  {
    id: 'COST_OVERRUN',
    name: '3. Pembengkakan Biaya & Addendum',
    badge: '🔴 EWS Merah Biaya',
    tagline: 'Finishing & Upgrade Granit (Modern BSD)',
    ewsTarget: 'RED',
    description:
      'Progres fisik 75% berjalan cepat, namun pengeluaran kas membengkak +Rp 109 Jt akibat upgrade marmer, kanopi baja WF, dan sanitair mewah.',
    highlights: [
      'Progres fisik 75% tapi serapan kas mencapai 93.8%',
      'Selection Sheet: 3 item finishing diajukan upgrade',
      'Peringatan Addendum & Change Order otomatis',
      'EWS Red: Biaya Overbudget Kritis (CPI 0.81)',
    ],
  },
  {
    id: 'RETENTION_LOCKED',
    name: '4. Serah Terima & Retensi Terkunci',
    badge: '🔒 Retensi 5% Terkunci',
    tagline: 'Fase Handover PHO (Tropis Cibubur)',
    ewsTarget: 'YELLOW',
    description:
      'Pembangunan mencapai 98.5%, termin 1-4 lunas. Pencairan Dana Retensi 5% (Rp 44 Jt) otomatis TERKUNCI oleh 5 tiket komplain aktif.',
    highlights: [
      'Fisik 98.5% (Tinggal perbaikan cacat)',
      '5 Tiket Komplain aktif: Granit kopong, talang bocor, pintu seret',
      'Uji Klaim Retensi ditolak sistem Gatekeeper sampai punch list tuntas',
      'Fitur BAST-1 selesai, menunggu verifikasi BAST-2',
    ],
  },
];

// Helper to set task progress
function applyProgressToTasks(
  stages: ConstructionStage[],
  stageIndex: number,
  progress: number
) {
  const stage = stages[stageIndex];
  if (!stage) return;
  for (const task of stage.tasks) {
    task.progressPercentage = progress;
    task.actualVolume = (task.plannedVolume * progress) / 100;
    task.status = 'VERIFIED';
    task.latestPhotoUrl =
      'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=600&q=80';
  }
}

// -------------------------------------------------------------
// 1. SKENARIO ON-TRACK (Pondasi & Struktur Bawah)
// -------------------------------------------------------------
export function createOnTrackScenario(): Project {
  const projectId = 'proj-ontrack-1';
  const totalBudget = 720_000_000;
  const stages = createDefaultStages(projectId, totalBudget);

  // Tahap 1.1 (Persiapan) & 1.2 (Pondasi) = 100% tuntas (5% + 15% = 20% fisik)
  applyProgressToTasks(stages, 0, 100);
  applyProgressToTasks(stages, 1, 100);

  // Tahap 1.3 (Kolom lt 1): Task 1 diajukan mandor 50%
  stages[2].tasks[0].pendingMandorProgress = 50;
  stages[2].tasks[0].status = 'PENDING_REVIEW';
  stages[2].tasks[0].latestPhotoUrl =
    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80';

  const termins: PaymentTermin[] = [
    {
      id: `${projectId}-term-dp`,
      projectId,
      name: 'Uang Muka (DP 20%)',
      requiredPhysicalProgress: 0,
      percentageOfContract: 20,
      amount: 144_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-1`,
      projectId,
      name: 'Termin 1 - Pondasi & Sloof Selesai (Syarat 20%)',
      requiredPhysicalProgress: 20,
      percentageOfContract: 20,
      amount: 144_000_000,
      isRetention: false,
      status: 'CLAIMABLE', // Siap diklaim karena progres fisik pas 20%
    },
    {
      id: `${projectId}-term-2`,
      projectId,
      name: 'Termin 2 - Struktur Dak & Dinding (Syarat 50%)',
      requiredPhysicalProgress: 50,
      percentageOfContract: 25,
      amount: 180_000_000,
      isRetention: false,
      status: 'LOCKED',
    },
    {
      id: `${projectId}-term-3`,
      projectId,
      name: 'Termin 3 - Atap & Plesteran MEP (Syarat 75%)',
      requiredPhysicalProgress: 75,
      percentageOfContract: 20,
      amount: 144_000_000,
      isRetention: false,
      status: 'LOCKED',
    },
    {
      id: `${projectId}-term-4`,
      projectId,
      name: 'Termin 4 - Pelunasan Fisik 100% (BAST-1)',
      requiredPhysicalProgress: 100,
      percentageOfContract: 10,
      amount: 72_000_000,
      isRetention: false,
      status: 'LOCKED',
    },
    {
      id: `${projectId}-term-retensi`,
      projectId,
      name: 'Dana Retensi Garansi Pemeliharaan (5%)',
      requiredPhysicalProgress: 100,
      percentageOfContract: 5,
      amount: 36_000_000,
      isRetention: true,
      status: 'LOCKED',
    },
  ];

  const transactions: FinancialTx[] = [
    {
      id: `${projectId}-tx-dp`,
      projectId,
      txType: 'DP',
      description: 'Penerimaan Uang Muka Kontrak SPK (DP 20%)',
      amount: 144_000_000,
      status: 'APPROVED',
      createdAt: '2026-10-01T08:00:00Z',
      approvedAt: '2026-10-01T10:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-1`,
      projectId,
      stageId: stages[1].id,
      txType: 'MATERIAL',
      description: 'Besi Beton Ulir D13 & Kawat Bendrat Sloof',
      amount: 52_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-10T11:00:00Z',
      approvedAt: '2026-10-10T14:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-2`,
      projectId,
      stageId: stages[1].id,
      txType: 'MATERIAL',
      description: 'Ready Mix Beton Cor K-250 (3 Truk Molen)',
      amount: 38_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-18T15:30:00Z',
      approvedAt: '2026-10-18T17:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-3`,
      projectId,
      stageId: stages[2].id,
      txType: 'MATERIAL',
      description: 'Kayu Kaso 4x6 & Plywood Bekisting Kolom',
      amount: 14_500_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'PENDING',
      createdAt: '2026-10-29T10:00:00Z',
    },
  ];

  const workers: WorkerAttendance[] = [
    {
      id: 'w-1',
      workerName: 'Pak Wardi (Mandor Lapangan)',
      trade: 'TUKANG_BATU',
      dailyRate: 180_000,
      daysWorked: 5,
      kasbonAmount: 150_000,
    },
    {
      id: 'w-2',
      workerName: 'Pak Jajang (Kepala Tukang Besi)',
      trade: 'TUKANG_BESI',
      dailyRate: 175_000,
      daysWorked: 5,
      kasbonAmount: 50_000,
    },
    {
      id: 'w-3',
      workerName: 'Pak Joko (Tukang Bekisting Kayu)',
      trade: 'TUKANG_KAYU',
      dailyRate: 165_000,
      daysWorked: 5,
      kasbonAmount: 0,
    },
    {
      id: 'w-4',
      workerName: 'Mas Slamet (Kenek / Pembantu)',
      trade: 'KENEK',
      dailyRate: 120_000,
      daysWorked: 5,
      kasbonAmount: 50_000,
    },
  ];

  const siteLogs: DailySiteLog[] = [
    {
      id: 'log-1',
      date: '2026-10-31',
      weather: 'CERAH',
      weatherDelayHours: 0,
      tukangBatuCount: 3,
      tukangBesiCount: 3,
      tukangKayuCount: 2,
      kenekCount: 4,
      quickNote:
        'Pengecoran sloof pondasi kering sempurna. Perakitan tulangan kolom lt 1 dimulai.',
    },
  ];

  const materialRequisitions: MaterialRequisition[] = [
    {
      id: 'req-1',
      materialName: 'Pasir Pasang Extra',
      quantity: 1,
      uom: 'truk',
      urgency: 'BESOK_PAGI',
      status: 'APPROVED',
      createdAt: '2026-10-30T16:00:00Z',
    },
  ];

  const materialSelections: MaterialSelectionItem[] = [
    {
      id: 'sel-1',
      category: 'LANTAI',
      name: 'Lantai Utama Ruang Keluarga (120 m²)',
      specCode: 'FL-60x60-LUX',
      brand: 'Granit Tile Roman dCarrara 60x60 Glazed Polished',
      baseAllowancePerUnit: 180_000,
      selectedPricePerUnit: 245_000,
      volume: 120,
      photoUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      status: 'PENDING',
    },
  ];

  const dailyStories: DailyStory[] = [
    {
      id: 'story-1',
      date: 'Hari ke-28 (Minggu 4)',
      title: 'Pondasi Sloof Beton K-250 Selesai!',
      narration:
        'Kabar gembira! Seluruh struktur pondasi bawah dan sloof telah selesai dicor dengan mutu beton kuat K-250. Bangunan rumah Anda kini memiliki tumpuan yang kokoh tahan gempa.',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=600&q=80',
      progressHighlight: 'Pondasi 100% Tuntas',
    },
  ];

  return {
    id: projectId,
    name: 'Rumah Tinggal Pak Hendra - Grand Galaxy City',
    contractType: 'HYBRID',
    initialBudget: totalBudget,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 90,
    startDate: '2026-10-01',
    targetEndDate: '2027-03-31',
    stages,
    transactions,
    termins,
    punchList: [],
    changeOrders: [],
    workers,
    siteLogs,
    materialRequisitions,
    materialSelections,
    dailyStories,
  };
}

// -------------------------------------------------------------
// 2. SKENARIO WEATHER DELAY (Keterlambatan Cuaca & Material SOS)
// -------------------------------------------------------------
export function createWeatherDelayScenario(): Project {
  const projectId = 'proj-delay-2';
  const totalBudget = 950_000_000;
  const stages = createDefaultStages(projectId, totalBudget);

  // Tahap 1.1 (5%) & 1.2 (15%) selesai. Tahap 1.3 Struktur (25%) baru selesai separuh (12%).
  applyProgressToTasks(stages, 0, 100);
  applyProgressToTasks(stages, 1, 100);
  applyProgressToTasks(stages, 2, 48); // total fisik = 5 + 15 + (25 * 0.48 = 12) = 32% (target minggu 12 adalah 45%)

  // Mandor mengajukan opname 60% yang belum disetujui owner
  stages[2].tasks[2].pendingMandorProgress = 70;
  stages[2].tasks[2].status = 'PENDING_REVIEW';
  stages[2].tasks[2].latestPhotoUrl =
    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80';

  const termins: PaymentTermin[] = [
    {
      id: `${projectId}-term-dp`,
      projectId,
      name: 'Uang Muka (DP 20%)',
      requiredPhysicalProgress: 0,
      percentageOfContract: 20,
      amount: 190_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-1`,
      projectId,
      name: 'Termin 1 - Pondasi & Sloof Selesai (Syarat 20%)',
      requiredPhysicalProgress: 20,
      percentageOfContract: 20,
      amount: 190_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-2`,
      projectId,
      name: 'Termin 2 - Struktur Dak & Dinding (Syarat 50%)',
      requiredPhysicalProgress: 50,
      percentageOfContract: 25,
      amount: 237_500_000,
      isRetention: false,
      status: 'LOCKED', // Belum bisa diklaim karena fisik baru 32%
    },
    {
      id: `${projectId}-term-3`,
      projectId,
      name: 'Termin 3 - Atap & Plesteran MEP (Syarat 75%)',
      requiredPhysicalProgress: 75,
      percentageOfContract: 20,
      amount: 190_000_000,
      isRetention: false,
      status: 'LOCKED',
    },
    {
      id: `${projectId}-term-4`,
      projectId,
      name: 'Termin 4 - Pelunasan Fisik 100% (BAST-1)',
      requiredPhysicalProgress: 100,
      percentageOfContract: 10,
      amount: 95_000_000,
      isRetention: false,
      status: 'LOCKED',
    },
    {
      id: `${projectId}-term-retensi`,
      projectId,
      name: 'Dana Retensi Garansi Pemeliharaan (5%)',
      requiredPhysicalProgress: 100,
      percentageOfContract: 5,
      amount: 47_500_000,
      isRetention: true,
      status: 'LOCKED',
    },
  ];

  const transactions: FinancialTx[] = [
    {
      id: `${projectId}-tx-dp`,
      projectId,
      txType: 'DP',
      description: 'Penerimaan Uang Muka DP 20%',
      amount: 190_000_000,
      status: 'APPROVED',
      createdAt: '2026-08-01T08:00:00Z',
    },
    {
      id: `${projectId}-tx-t1`,
      projectId,
      txType: 'TERMIN',
      description: 'Pencairan Termin 1 (Fisik 20%)',
      amount: 190_000_000,
      status: 'APPROVED',
      createdAt: '2026-09-01T09:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-1`,
      projectId,
      stageId: stages[2].id,
      txType: 'MATERIAL',
      description: 'Besi Beton Ulir D10 & D13 Dak Lantai 2',
      amount: 68_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-15T10:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-2`,
      projectId,
      stageId: stages[2].id,
      txType: 'MATERIAL',
      description: 'Bondek Plat Cor 0.75mm & Wiremesh M8',
      amount: 42_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-22T14:00:00Z',
    },
  ];

  const workers: WorkerAttendance[] = [
    {
      id: 'w-1',
      workerName: 'Pak Daryono (Mandor Serpong)',
      trade: 'TUKANG_BATU',
      dailyRate: 185_000,
      daysWorked: 3, // tertahan hujan
      kasbonAmount: 200_000,
    },
    {
      id: 'w-2',
      workerName: 'Pak Kardi (Tukang Pembesian)',
      trade: 'TUKANG_BESI',
      dailyRate: 175_000,
      daysWorked: 3,
      kasbonAmount: 150_000,
    },
    {
      id: 'w-3',
      workerName: 'Mas Udin (Kenek Pengaduk)',
      trade: 'KENEK',
      dailyRate: 120_000,
      daysWorked: 3,
      kasbonAmount: 80_000,
    },
  ];

  const siteLogs: DailySiteLog[] = [
    {
      id: 'log-delay-1',
      date: '2026-10-31',
      weather: 'HUJAN_LEBAT',
      weatherDelayHours: 5,
      tukangBatuCount: 2,
      tukangBesiCount: 2,
      tukangKayuCount: 1,
      kenekCount: 2,
      quickNote:
        'Hujan deras disertai angin. Pengecoran dak ditunda agar kualitas semen tidak luntur. Menunggu cuaca teduh besok pagi.',
    },
  ];

  const materialRequisitions: MaterialRequisition[] = [
    {
      id: 'req-sos-1',
      materialName: 'Semen Portland Gresik 40kg (Emergency Cor)',
      quantity: 50,
      uom: 'sak',
      urgency: 'HARI_INI',
      status: 'PENDING',
      createdAt: '2026-10-31T07:15:00Z',
    },
    {
      id: 'req-sos-2',
      materialName: 'Terpal Proyek Pelindung Cor 6x8m',
      quantity: 4,
      uom: 'lembar',
      urgency: 'HARI_INI',
      status: 'PENDING',
      createdAt: '2026-10-31T07:30:00Z',
    },
  ];

  const dailyStories: DailyStory[] = [
    {
      id: 'story-delay-1',
      date: 'Minggu ke-12',
      title: 'Pemasangan Bekisting & Wiremesh Dak Lt 2',
      narration:
        'Pekerja telah merakit tulangan kawat wiremesh M8 di lantai 2. Demi menjaga mutu beton terbaik, pengecoran menunggu jeda hujan deras.',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
      progressHighlight: 'Keterlambatan Cuaca (SPI 0.78)',
    },
  ];

  return {
    id: projectId,
    name: 'Villa Griya Serpong - Rumah 2 Lantai (Keterlambatan Cuaca)',
    contractType: 'HYBRID',
    initialBudget: totalBudget,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 90,
    startDate: '2026-08-01',
    targetEndDate: '2027-02-28',
    stages,
    transactions,
    termins,
    punchList: [],
    changeOrders: [],
    workers,
    siteLogs,
    materialRequisitions,
    dailyStories,
  };
}

// -------------------------------------------------------------
// 3. SKENARIO COST OVERRUN (Pembengkakan Biaya & Addendum Finishing)
// -------------------------------------------------------------
export function createCostOverrunScenario(): Project {
  const projectId = 'proj-overrun-3';
  const totalBudget = 840_000_000;
  const stages = createDefaultStages(projectId, totalBudget);

  // Tahap 1.1 s/d 1.5 tuntas 100% (70%). Tahap 1.6 MEP tuntas 50% (5%). Total fisik = 75%
  applyProgressToTasks(stages, 0, 100);
  applyProgressToTasks(stages, 1, 100);
  applyProgressToTasks(stages, 2, 100);
  applyProgressToTasks(stages, 3, 100);
  applyProgressToTasks(stages, 4, 100);
  applyProgressToTasks(stages, 5, 50);

  const termins: PaymentTermin[] = [
    {
      id: `${projectId}-term-dp`,
      projectId,
      name: 'Uang Muka (DP 20%)',
      requiredPhysicalProgress: 0,
      percentageOfContract: 20,
      amount: 168_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-1`,
      projectId,
      name: 'Termin 1 - Pondasi & Struktur Bawah (25%)',
      requiredPhysicalProgress: 25,
      percentageOfContract: 25,
      amount: 210_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-2`,
      projectId,
      name: 'Termin 2 - Struktur Dak & Atap (50%)',
      requiredPhysicalProgress: 50,
      percentageOfContract: 25,
      amount: 210_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-3`,
      projectId,
      name: 'Termin 3 - Dinding & Plesteran MEP (75%)',
      requiredPhysicalProgress: 75,
      percentageOfContract: 20,
      amount: 168_000_000,
      isRetention: false,
      status: 'CLAIMABLE',
    },
    {
      id: `${projectId}-term-retensi`,
      projectId,
      name: 'Dana Retensi Garansi Pemeliharaan (5%)',
      requiredPhysicalProgress: 100,
      percentageOfContract: 5,
      amount: 42_000_000,
      isRetention: true,
      status: 'LOCKED',
    },
  ];

  // Total pengeluaran kas sangat tinggi mencapai Rp 788 Jt
  const transactions: FinancialTx[] = [
    {
      id: `${projectId}-tx-dp`,
      projectId,
      txType: 'DP',
      description: 'Penerimaan Uang Muka DP 20%',
      amount: 168_000_000,
      status: 'APPROVED',
      createdAt: '2026-06-01T08:00:00Z',
    },
    {
      id: `${projectId}-tx-term-1`,
      projectId,
      txType: 'TERMIN',
      description: 'Pencairan Termin 1',
      amount: 210_000_000,
      status: 'APPROVED',
      createdAt: '2026-07-15T09:00:00Z',
    },
    {
      id: `${projectId}-tx-term-2`,
      projectId,
      txType: 'TERMIN',
      description: 'Pencairan Termin 2',
      amount: 210_000_000,
      status: 'APPROVED',
      createdAt: '2026-08-30T10:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-upgrade`,
      projectId,
      stageId: stages[6].id,
      txType: 'MATERIAL',
      description:
        'Granit Tile 80x80 Polished & Semen Mortar Khusus MU-400 (Upgrade Pemilik)',
      amount: 115_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-15T11:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-sanitary`,
      projectId,
      stageId: stages[6].id,
      txType: 'MATERIAL',
      description: 'Sanitary Premium Toto Eco-Washer & Keran Panas Dingin',
      amount: 55_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-25T14:00:00Z',
    },
    {
      id: `${projectId}-tx-mat-kanopi`,
      projectId,
      stageId: stages[6].id,
      txType: 'MATERIAL',
      description: 'Baja WF Carport & Atap Kaca Tempered (Pekerjaan Tambah)',
      amount: 38_000_000,
      receiptPhotoUrl:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      deliveryPhotoUrl:
        'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED',
      createdAt: '2026-10-30T10:00:00Z',
    },
  ];

  const materialSelections: MaterialSelectionItem[] = [
    {
      id: 'sel-bsd-1',
      category: 'LANTAI',
      name: 'Lantai Utama & Foyer (140 m²)',
      specCode: 'FL-80x80-INDO',
      brand: 'Granit Tile Indogress 80x80 Carrara White Polished',
      baseAllowancePerUnit: 180_000,
      selectedPricePerUnit: 340_000,
      volume: 140,
      photoUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      status: 'APPROVED_BY_OWNER',
    },
    {
      id: 'sel-bsd-2',
      category: 'CAT_DINDING',
      name: 'Cat Dinding Interior & Plafon (580 m²)',
      specCode: 'PNT-JOTUN-SHEEN',
      brand: 'Jotun Majestic True Beauty Sheen (Luxury Washable)',
      baseAllowancePerUnit: 35_000,
      selectedPricePerUnit: 58_000,
      volume: 580,
      photoUrl:
        'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
      status: 'PENDING',
    },
    {
      id: 'sel-bsd-3',
      category: 'SANITAIR',
      name: 'Sanitair Kamar Mandi Utama (3 Unit)',
      specCode: 'SAN-TOTO-PREM',
      brand: 'TOTO CW421J Soft Close + Eco-Washer + Shower Panas Dingin',
      baseAllowancePerUnit: 3_500_000,
      selectedPricePerUnit: 7_800_000,
      volume: 3,
      photoUrl:
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
      status: 'PENDING',
    },
  ];

  const changeOrders = [
    {
      id: 'co-bsd-1',
      projectId,
      stageId: stages[6].id,
      title: 'Upgrade Granit 80x80 & Kanopi Kaca Tempered Fasad',
      costDelta: 72_000_000,
      scheduleDaysDelta: 10,
      status: 'PROPOSED' as const,
    },
  ];

  const workers: WorkerAttendance[] = [
    {
      id: 'w-1',
      workerName: 'Pak Syukur (Spesialis Granit)',
      trade: 'TUKANG_BATU',
      dailyRate: 195_000,
      daysWorked: 6,
      kasbonAmount: 300_000,
    },
    {
      id: 'w-2',
      workerName: 'Pak Herman (Tukang Cat Interior)',
      trade: 'TUKANG_KAYU',
      dailyRate: 170_000,
      daysWorked: 6,
      kasbonAmount: 150_000,
    },
  ];

  const dailyStories: DailyStory[] = [
    {
      id: 'story-bsd-1',
      date: 'Minggu ke-18',
      title: 'Pemasangan Granit Tile 80x80 & Cat Interior',
      narration:
        'Ruang keluarga Anda tampak sangat lapang dan elegan dengan ubin granit 80x80 motif marmer. Pemasangan menggunakan klip perata (leveling spacer) untuk nat yang presisi.',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      progressHighlight: 'Finishing 75% (Overrun Biaya)',
    },
  ];

  return {
    id: projectId,
    name: 'Rumah Modern BSD - Ibu Sheila (Cost Overrun Finishing)',
    contractType: 'COST_PLUS',
    initialBudget: totalBudget,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 90,
    startDate: '2026-06-01',
    targetEndDate: '2026-12-15',
    stages,
    transactions,
    termins,
    punchList: [],
    changeOrders,
    workers,
    materialSelections,
    dailyStories,
  };
}

// -------------------------------------------------------------
// 4. SKENARIO RETENTION LOCKED (Fase Handover & Komplain Cacat)
// -------------------------------------------------------------
export function createRetentionLockedScenario(): Project {
  const projectId = 'proj-retention-4';
  const totalBudget = 880_000_000;
  const stages = createDefaultStages(projectId, totalBudget);

  // Hampir seluruh tahapan 100% tuntas (98.5% fisik total)
  applyProgressToTasks(stages, 0, 100);
  applyProgressToTasks(stages, 1, 100);
  applyProgressToTasks(stages, 2, 100);
  applyProgressToTasks(stages, 3, 100);
  applyProgressToTasks(stages, 4, 100);
  applyProgressToTasks(stages, 5, 100);
  applyProgressToTasks(stages, 6, 100); // 100% fisik tuntas (masuk masa pemeliharaan retensi)

  const termins: PaymentTermin[] = [
    {
      id: `${projectId}-term-dp`,
      projectId,
      name: 'Uang Muka (DP 20%)',
      requiredPhysicalProgress: 0,
      percentageOfContract: 20,
      amount: 176_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-1`,
      projectId,
      name: 'Termin 1 - Pondasi & Struktur Bawah (25%)',
      requiredPhysicalProgress: 25,
      percentageOfContract: 20,
      amount: 176_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-2`,
      projectId,
      name: 'Termin 2 - Struktur Dak & Atap (50%)',
      requiredPhysicalProgress: 50,
      percentageOfContract: 25,
      amount: 220_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-3`,
      projectId,
      name: 'Termin 3 - Dinding & Plesteran MEP (75%)',
      requiredPhysicalProgress: 75,
      percentageOfContract: 20,
      amount: 176_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-4`,
      projectId,
      name: 'Termin 4 - Pelunasan Fisik BAST-1 (100%)',
      requiredPhysicalProgress: 95,
      percentageOfContract: 10,
      amount: 88_000_000,
      isRetention: false,
      status: 'PAID',
    },
    {
      id: `${projectId}-term-retensi`,
      projectId,
      name: 'Dana Retensi Garansi Pemeliharaan (5%)',
      requiredPhysicalProgress: 100,
      percentageOfContract: 5,
      amount: 44_000_000,
      isRetention: true,
      status: 'LOCKED', // TERKUNCI KARENA PUNCH LIST AKTIF!
    },
  ];

  // 5 Tiket Punch List Aktif
  const punchList: PunchListItem[] = [
    {
      id: 'pl-1',
      projectId,
      stageId: stages[6].id,
      title: 'Granit kopong (11 keping) di ruang tamu & bawah tangga',
      areaLocation: 'Lantai 1 - Ruang Utama',
      defectPhotoUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      status: 'OPEN',
      createdAt: '2026-10-25T10:00:00Z',
    },
    {
      id: 'pl-2',
      projectId,
      stageId: stages[4].id,
      title: 'Talang dak beton rembes ke plafon teras belakang saat hujan lebat',
      areaLocation: 'Teras Belakang & Void',
      defectPhotoUrl:
        'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=600&q=80',
      status: 'OPEN',
      createdAt: '2026-10-26T14:30:00Z',
    },
    {
      id: 'pl-3',
      projectId,
      stageId: stages[3].id,
      title: 'Retak rambut acian di sudut kamar tidur anak lt 2',
      areaLocation: 'Lantai 2 - Kamar Anak',
      defectPhotoUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
      status: 'OPEN',
      createdAt: '2026-10-27T09:15:00Z',
    },
    {
      id: 'pl-4',
      projectId,
      stageId: stages[6].id,
      title: 'Pintu utama kayu jati seret dan menggesek lantai granit',
      areaLocation: 'Pintu Utama Depan',
      defectPhotoUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
      fixedPhotoUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
      status: 'FIXED_BY_CONTRACTOR', // Menunggu owner verifikasi
      createdAt: '2026-10-28T11:00:00Z',
    },
    {
      id: 'pl-5',
      projectId,
      stageId: stages[6].id,
      title: 'Sealant karet jendela aluminium ruang tamu kurang rapi',
      areaLocation: 'Kusen Jendela Fasad Depan',
      defectPhotoUrl:
        'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80',
      status: 'OPEN',
      createdAt: '2026-10-29T16:00:00Z',
    },
  ];

  const transactions: FinancialTx[] = [
    {
      id: `${projectId}-tx-total-paid`,
      projectId,
      txType: 'TERMIN',
      description: 'Total Pembayaran Fisik 95% (DP + Termin 1 s/d 4 Lunas)',
      amount: 836_000_000,
      status: 'APPROVED',
      createdAt: '2026-10-20T09:00:00Z',
    },
  ];

  const workers: WorkerAttendance[] = [
    {
      id: 'w-1',
      workerName: 'Pak Maryadi (Spesialis Retensi & Servis)',
      trade: 'TUKANG_BATU',
      dailyRate: 180_000,
      daysWorked: 4,
      kasbonAmount: 100_000,
    },
    {
      id: 'w-2',
      workerName: 'Pak Bambang (Tukang Kayu & Daun Pintu)',
      trade: 'TUKANG_KAYU',
      dailyRate: 175_000,
      daysWorked: 3,
      kasbonAmount: 0,
    },
  ];

  const dailyStories: DailyStory[] = [
    {
      id: 'story-cibubur-1',
      date: 'Minggu ke-24 (Serah Terima)',
      title: 'Rumah Impian Siap Huni - Perbaikan Cacat Mutu',
      narration:
        'Selamat! Bangunan rumah tropis Anda telah berdiri megah dan siap dihuni. Tim tukang kami sedang menyelesaikan perbaikan detail cat dan nat keramik agar rumah Anda 100% sempurna saat BAST-2.',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      progressHighlight: 'Fisik 98.5% (Retensi Terkunci)',
    },
  ];

  return {
    id: projectId,
    name: 'Rumah Tropis Cibubur - Pak Adrian (Serah Terima & Retensi 5%)',
    contractType: 'TURNKEY',
    initialBudget: totalBudget,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 90,
    startDate: '2026-05-01',
    targetEndDate: '2026-11-01',
    bast1CompletedAt: '2026-10-20T09:00:00Z',
    stages,
    transactions,
    termins,
    punchList,
    changeOrders: [],
    workers,
    dailyStories,
  };
}

export function getProjectByScenario(scenarioId: ScenarioId): Project {
  switch (scenarioId) {
    case 'WEATHER_DELAY':
      return createWeatherDelayScenario();
    case 'COST_OVERRUN':
      return createCostOverrunScenario();
    case 'RETENTION_LOCKED':
      return createRetentionLockedScenario();
    case 'ON_TRACK':
    default:
      return createOnTrackScenario();
  }
}
