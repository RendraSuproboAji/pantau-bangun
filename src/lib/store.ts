import { createDefaultStages } from '@/domain/templates';
import {
  ScenarioId,
  SCENARIO_METAS,
  getProjectByScenario,
} from '@/domain/scenario-presets';
import {
  applyApprovedChangeOrder,
  calculateProjectPhysicalProgress,
  submitMandorTaskOpname,
  updateTaskProgressWithPhoto,
  verifyMandorTaskOpname,
} from '@/domain/progress-engine';
import {
  evaluateProjectEws,
  validateFinancialTxSubmission,
} from '@/domain/finance-engine';
import {
  approveTerminPayment,
  claimTermin,
  rejectTerminClaim,
  syncTerminStatuses,
} from '@/domain/gatekeeper';
import {
  DailySiteLog,
  DailyStory,
  EwsResult,
  FinancialTx,
  MaterialRequisition,
  MaterialSelectionItem,
  MaterialUrgency,
  Project,
  WeatherType,
  WorkerAttendance,
} from '@/domain/types';

export type ProjectAction =
  | {
      type: 'UPDATE_TASK_PROGRESS';
      stageId: string;
      taskId: string;
      progressPercentage: number;
      photoUrl: string;
    }
  | {
      type: 'SUBMIT_MANDOR_OPNAME';
      stageId: string;
      taskId: string;
      actualVolume: number;
      photoUrl: string;
    }
  | {
      type: 'VERIFY_MANDOR_OPNAME';
      stageId: string;
      taskId: string;
    }
  | {
      type: 'SUBMIT_MATERIAL_TX';
      stageId: string;
      description: string;
      amount: number;
      receiptPhotoUrl: string;
      deliveryPhotoUrl: string;
    }
  | {
      type: 'SUBMIT_LABOR_TX';
      stageId: string;
      description: string;
      amount: number;
    }
  | {
      type: 'REVIEW_TX';
      txId: string;
      decision: 'APPROVED' | 'NEEDS_REVISION';
      revisionNote?: string;
    }
  | {
      type: 'CREATE_PUNCH_ITEM';
      stageId: string;
      title: string;
      areaLocation: string;
      defectPhotoUrl: string;
    }
  | {
      type: 'SUBMIT_PUNCH_FIX';
      punchId: string;
      fixedPhotoUrl: string;
    }
  | {
      type: 'VERIFY_PUNCH_ITEM';
      punchId: string;
    }
  | {
      type: 'CLAIM_TERMIN';
      terminId: string;
    }
  | {
      type: 'APPROVE_TERMIN';
      terminId: string;
    }
  | {
      type: 'REJECT_TERMIN';
      terminId: string;
    }
  | {
      type: 'APPROVE_CHANGE_ORDER';
      changeOrderId: string;
    }
  | {
      type: 'REJECT_CHANGE_ORDER';
      changeOrderId: string;
    }
  | {
      type: 'COMPLETE_BAST1';
    }
  | {
      type: 'RECORD_WORKER_KASBON';
      workerId: string;
      amount: number;
    }
  | {
      type: 'UPDATE_WORKER_ATTENDANCE';
      workerId: string;
      daysWorked: number;
    }
  | {
      type: 'SUBMIT_SITE_LOG';
      weather: WeatherType;
      delayHours: number;
      batu: number;
      besi: number;
      kayu: number;
      kenek: number;
      note: string;
    }
  | {
      type: 'SUBMIT_MATERIAL_REQUISITION';
      materialName: string;
      quantity: number;
      uom: string;
      urgency: MaterialUrgency;
    }
  | {
      type: 'APPROVE_MATERIAL_REQUISITION';
      requisitionId: string;
    }
  | {
      type: 'DELIVER_MATERIAL_REQUISITION';
      requisitionId: string;
    }
  | {
      type: 'APPROVE_MATERIAL_SELECTION';
      selectionId: string;
    }
  | {
      type: 'SWITCH_SCENARIO';
      scenarioId: ScenarioId;
    };

function buildInitialDemoProject(): Project {
  const projectId = 'proj-demo-1';
  const totalBudget = 500_000_000;
  let stages = createDefaultStages(projectId, totalBudget);

  // Stage 1 (1.1) & Stage 2 (1.2) 100% verified (5% + 15% = 20% total verified physical progress)
  for (const sIdx of [0, 1]) {
    for (const task of stages[sIdx].tasks) {
      stages[sIdx] = updateTaskProgressWithPhoto(
        stages[sIdx],
        task.id,
        100,
        'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=600&q=80'
      );
    }
  }

  // Pre-populate a pending Mandor WBS Opname on Stage 3 Task 1 (1.3.1 Kolom struktur utama: 6 m3 of 12 m3 = 50%)
  stages[2] = submitMandorTaskOpname(
    stages[2],
    stages[2].tasks[0].id,
    6,
    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=80'
  );

  return {
    id: projectId,
    name: 'Pembangunan Rumah Tinggal 2 Lantai - Bintaro Sektor 9',
    contractType: 'HYBRID',
    initialBudget: totalBudget,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 60,
    startDate: '2026-10-01',
    targetEndDate: '2027-04-01',
    stages,
    transactions: [
      {
        id: 'tx-dp-1',
        projectId,
        txType: 'DP',
        description: 'Pembayaran Uang Muka (DP 20%)',
        amount: 100_000_000,
        status: 'APPROVED',
        createdAt: '2026-10-01T09:00:00Z',
        approvedAt: '2026-10-01T10:00:00Z',
      },
      {
        id: 'tx-mat-1',
        projectId,
        stageId: stages[1].id,
        txType: 'MATERIAL',
        description: 'Besi Beton Ulir D13 & Semen 80 Sak (Pondasi & Sloof)',
        amount: 45_000_000,
        receiptPhotoUrl:
          'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
        deliveryPhotoUrl:
          'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
        status: 'APPROVED',
        createdAt: '2026-10-15T14:00:00Z',
        approvedAt: '2026-10-15T16:00:00Z',
      },
    ],
    termins: [
      {
        id: 'term-1',
        projectId,
        name: 'Termin 1 - Pondasi & Sloof Selesai (Syarat 20%)',
        requiredPhysicalProgress: 20,
        percentageOfContract: 25,
        amount: 125_000_000,
        isRetention: false,
        status: 'CLAIMABLE',
      },
      {
        id: 'term-2',
        projectId,
        name: 'Termin 2 - Struktur & Atap Selesai (Syarat 55%)',
        requiredPhysicalProgress: 55,
        percentageOfContract: 30,
        amount: 150_000_000,
        isRetention: false,
        status: 'LOCKED',
      },
      {
        id: 'term-retensi',
        projectId,
        name: 'Dana Retensi Garansi Pemeliharaan (5%)',
        requiredPhysicalProgress: 100,
        percentageOfContract: 5,
        amount: 25_000_000,
        isRetention: true,
        status: 'LOCKED',
      },
    ],
    punchList: [],
    changeOrders: [
      {
        id: 'co-demo-1',
        projectId,
        stageId: stages[6].id,
        title: 'Penambahan Kanopi Carport Baja WF & Alderon',
        costDelta: 25_000_000,
        scheduleDaysDelta: 7,
        status: 'PROPOSED',
      },
    ],
    // Fitur Khusus Mandor: Pekerja, Kasbon Sabtuan, Log Harian & Permintaan Material
    workers: [
      {
        id: 'w-1',
        workerName: 'Pak Wardi',
        trade: 'TUKANG_BATU',
        dailyRate: 160_000,
        daysWorked: 5,
        kasbonAmount: 150_000,
      },
      {
        id: 'w-2',
        workerName: 'Pak Jajang',
        trade: 'TUKANG_BESI',
        dailyRate: 165_000,
        daysWorked: 5,
        kasbonAmount: 100_000,
      },
      {
        id: 'w-3',
        workerName: 'Mas Bejo',
        trade: 'KENEK',
        dailyRate: 110_000,
        daysWorked: 6,
        kasbonAmount: 50_000,
      },
      {
        id: 'w-4',
        workerName: 'Mas Sugeng',
        trade: 'KENEK',
        dailyRate: 110_000,
        daysWorked: 5,
        kasbonAmount: 0,
      },
    ],
    siteLogs: [
      {
        id: 'log-today',
        date: '2026-10-31',
        weather: 'CERAH',
        weatherDelayHours: 0,
        tukangBatuCount: 3,
        tukangBesiCount: 2,
        tukangKayuCount: 1,
        kenekCount: 4,
        quickNote: 'Pemasangan bekisting kolom lantai 2 dan perakitan besi sengkang.',
      },
    ],
    materialRequisitions: [
      {
        id: 'req-1',
        materialName: 'Semen Portland Gresik 40kg',
        quantity: 40,
        uom: 'sak',
        urgency: 'BESOK_PAGI',
        status: 'PENDING',
        createdAt: '2026-10-31T08:00:00Z',
      },
      {
        id: 'req-2',
        materialName: 'Pasir Pasang Lumajang',
        quantity: 1,
        uom: 'dump truk',
        urgency: 'LUSA',
        status: 'APPROVED',
        createdAt: '2026-10-30T10:00:00Z',
      },
    ],
    // Fitur Khusus Pemilik: Selection Sheet & Daily Stories
    materialSelections: [
      {
        id: 'sel-1',
        category: 'LANTAI',
        name: 'Granit Lantai Utama 60x60',
        specCode: 'Carrara White Glazed Polished 60x60',
        brand: 'Valentino Gress',
        baseAllowancePerUnit: 180_000,
        selectedPricePerUnit: 260_000,
        volume: 120,
        photoUrl:
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
        status: 'PENDING',
      },
      {
        id: 'sel-2',
        category: 'CAT_DINDING',
        name: 'Cat Dinding Eksterior Weatherbond',
        specCode: 'Brilliant White NP-OW-1002',
        brand: 'Nippon Paint',
        baseAllowancePerUnit: 45_000,
        selectedPricePerUnit: 52_000,
        volume: 250,
        photoUrl:
          'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80',
        status: 'APPROVED_BY_OWNER',
      },
      {
        id: 'sel-3',
        category: 'SANITAIR',
        name: 'Kloset Duduk Kamar Mandi Utama',
        specCode: 'Monoblok Eco-Washer CW633J Soft Close',
        brand: 'TOTO',
        baseAllowancePerUnit: 2_500_000,
        selectedPricePerUnit: 3_200_000,
        volume: 2,
        photoUrl:
          'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
        status: 'PENDING',
      },
    ],
    dailyStories: [
      {
        id: 'story-1',
        date: '31 Okt 2026',
        title: 'Pengecoran Kolom & Balok Lt 2',
        narration:
          'Pengecoran berjalan lancar dengan mutu K-250. Seluruh tulangan besi D13 terikat rapi dan siap lanjut ke pekerjaan dinding hebel besok pagi.',
        afterPhotoUrl:
          'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=600&q=80',
        progressHighlight: 'Struktur Lantai 1 & Pondasi 100% Selesai',
      },
    ],
  };
}

let currentScenarioId: ScenarioId = 'ON_TRACK';
let currentProject: Project = getProjectByScenario(currentScenarioId);

export function getCurrentScenarioId(): ScenarioId {
  return currentScenarioId;
}

export function getProject(): Project {
  return currentProject;
}

export function resetDemoProject(scenarioId: ScenarioId = 'ON_TRACK'): Project {
  currentScenarioId = scenarioId;
  currentProject = getProjectByScenario(scenarioId);
  return currentProject;
}

export function dispatchProjectAction(action: ProjectAction): {
  project: Project;
  ews: EwsResult;
  physicalProgress: number;
} {
  switch (action.type) {
    case 'UPDATE_TASK_PROGRESS': {
      currentProject = {
        ...currentProject,
        stages: currentProject.stages.map((s) =>
          s.id === action.stageId
            ? updateTaskProgressWithPhoto(
                s,
                action.taskId,
                action.progressPercentage,
                action.photoUrl
              )
            : s
        ),
      };
      break;
    }

    case 'SUBMIT_MANDOR_OPNAME': {
      currentProject = {
        ...currentProject,
        stages: currentProject.stages.map((s) =>
          s.id === action.stageId
            ? submitMandorTaskOpname(
                s,
                action.taskId,
                action.actualVolume,
                action.photoUrl
              )
            : s
        ),
      };
      break;
    }

    case 'VERIFY_MANDOR_OPNAME': {
      currentProject = {
        ...currentProject,
        stages: currentProject.stages.map((s) =>
          s.id === action.stageId ? verifyMandorTaskOpname(s, action.taskId) : s
        ),
      };
      break;
    }

    case 'SUBMIT_MATERIAL_TX': {
      const draft: Omit<FinancialTx, 'id' | 'status' | 'createdAt'> = {
        projectId: currentProject.id,
        stageId: action.stageId,
        txType: 'MATERIAL',
        description: action.description,
        amount: action.amount,
        receiptPhotoUrl: action.receiptPhotoUrl,
        deliveryPhotoUrl: action.deliveryPhotoUrl,
      };
      validateFinancialTxSubmission(draft);
      const newTx: FinancialTx = {
        ...draft,
        id: `tx-${Date.now()}`,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };
      currentProject = {
        ...currentProject,
        transactions: [newTx, ...currentProject.transactions],
      };
      break;
    }

    case 'SUBMIT_LABOR_TX': {
      const draft: Omit<FinancialTx, 'id' | 'status' | 'createdAt'> = {
        projectId: currentProject.id,
        stageId: action.stageId,
        txType: 'LABOR',
        description: action.description,
        amount: action.amount,
      };
      validateFinancialTxSubmission(draft);
      const newTx: FinancialTx = {
        ...draft,
        id: `tx-${Date.now()}`,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };
      currentProject = {
        ...currentProject,
        transactions: [newTx, ...currentProject.transactions],
      };
      break;
    }

    case 'REVIEW_TX': {
      currentProject = {
        ...currentProject,
        transactions: currentProject.transactions.map((t) =>
          t.id === action.txId
            ? {
                ...t,
                status: action.decision,
                revisionNote: action.revisionNote,
                approvedAt:
                  action.decision === 'APPROVED'
                    ? new Date().toISOString()
                    : undefined,
              }
            : t
        ),
      };
      break;
    }

    case 'CREATE_PUNCH_ITEM': {
      if (!action.title || action.title.trim().length === 0) {
        throw new Error('Judul temuan komplain wajib diisi.');
      }
      if (!action.defectPhotoUrl || action.defectPhotoUrl.trim().length === 0) {
        throw new Error('Foto bukti temuan cacat wajib dilampirkan.');
      }
      currentProject = {
        ...currentProject,
        punchList: [
          {
            id: `pl-${Date.now()}`,
            projectId: currentProject.id,
            stageId: action.stageId,
            title: action.title.trim(),
            areaLocation: action.areaLocation.trim(),
            defectPhotoUrl: action.defectPhotoUrl.trim(),
            status: 'OPEN',
            createdAt: new Date().toISOString(),
          },
          ...currentProject.punchList,
        ],
      };
      break;
    }

    case 'SUBMIT_PUNCH_FIX': {
      if (!action.fixedPhotoUrl || action.fixedPhotoUrl.trim().length === 0) {
        throw new Error('Wajib melampirkan foto bukti perbaikan komplain.');
      }
      currentProject = {
        ...currentProject,
        punchList: currentProject.punchList.map((p) =>
          p.id === action.punchId
            ? {
                ...p,
                fixedPhotoUrl: action.fixedPhotoUrl.trim(),
                status: 'FIXED_BY_CONTRACTOR',
              }
            : p
        ),
      };
      break;
    }

    case 'VERIFY_PUNCH_ITEM': {
      const target = currentProject.punchList.find(
        (p) => p.id === action.punchId
      );
      if (!target) {
        throw new Error('Item komplain tidak ditemukan.');
      }
      if (target.status !== 'FIXED_BY_CONTRACTOR' || !target.fixedPhotoUrl) {
        throw new Error(
          'Komplain belum dapat ditutup: mandor/kontraktor belum mengunggah foto bukti perbaikan.'
        );
      }
      currentProject = {
        ...currentProject,
        punchList: currentProject.punchList.map((p) =>
          p.id === action.punchId ? { ...p, status: 'VERIFIED_CLOSED' } : p
        ),
      };
      break;
    }

    case 'CLAIM_TERMIN': {
      currentProject = claimTermin(currentProject, action.terminId);
      break;
    }

    case 'APPROVE_TERMIN': {
      currentProject = approveTerminPayment(currentProject, action.terminId);
      break;
    }

    case 'REJECT_TERMIN': {
      currentProject = rejectTerminClaim(currentProject, action.terminId);
      break;
    }

    case 'APPROVE_CHANGE_ORDER': {
      currentProject = applyApprovedChangeOrder(
        currentProject,
        action.changeOrderId
      );
      break;
    }

    case 'REJECT_CHANGE_ORDER': {
      const targetCo = currentProject.changeOrders.find(
        (c) => c.id === action.changeOrderId
      );
      if (!targetCo) {
        throw new Error(`Change Order ${action.changeOrderId} tidak ditemukan.`);
      }
      if (targetCo.status === 'APPROVED') {
        throw new Error('Change Order yang sudah disetujui tidak dapat ditolak.');
      }
      currentProject = {
        ...currentProject,
        changeOrders: currentProject.changeOrders.map((c) =>
          c.id === action.changeOrderId ? { ...c, status: 'REJECTED' } : c
        ),
      };
      break;
    }

    case 'COMPLETE_BAST1': {
      const progress = calculateProjectPhysicalProgress(currentProject.stages);
      if (progress < 100) {
        throw new Error(
          `BAST-1 hanya dapat ditandatangani saat progres fisik 100% (saat ini ${progress}%).`
        );
      }
      const openComplaints = currentProject.punchList.filter(
        (p) => p.status !== 'VERIFIED_CLOSED'
      );
      if (openComplaints.length > 0) {
        throw new Error(
          `BAST-1 terkunci: Masih ada ${openComplaints.length} item Punch List yang belum ditutup.`
        );
      }
      currentProject = {
        ...currentProject,
        bast1CompletedAt: new Date().toISOString(),
      };
      break;
    }

    case 'RECORD_WORKER_KASBON': {
      if (!Number.isFinite(action.amount) || action.amount <= 0) {
        throw new Error('Nominal kasbon harus lebih besar dari 0.');
      }
      const workers = (currentProject.workers || []).map((w) =>
        w.id === action.workerId
          ? { ...w, kasbonAmount: w.kasbonAmount + action.amount }
          : w
      );
      currentProject = { ...currentProject, workers };
      break;
    }

    case 'UPDATE_WORKER_ATTENDANCE': {
      if (
        !Number.isInteger(action.daysWorked) ||
        action.daysWorked < 0 ||
        action.daysWorked > 31
      ) {
        throw new Error('Jumlah hari kerja harus bilangan bulat 0–31.');
      }
      const workers = (currentProject.workers || []).map((w) =>
        w.id === action.workerId ? { ...w, daysWorked: action.daysWorked } : w
      );
      currentProject = { ...currentProject, workers };
      break;
    }

    case 'SUBMIT_SITE_LOG': {
      const newLog: DailySiteLog = {
        id: `log-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        weather: action.weather,
        weatherDelayHours: action.weather.startsWith('HUJAN')
          ? action.delayHours
          : 0,
        tukangBatuCount: action.batu,
        tukangBesiCount: action.besi,
        tukangKayuCount: action.kayu,
        kenekCount: action.kenek,
        quickNote: action.note,
      };
      currentProject = {
        ...currentProject,
        siteLogs: [newLog, ...(currentProject.siteLogs || [])],
      };
      break;
    }

    case 'SUBMIT_MATERIAL_REQUISITION': {
      const newReq: MaterialRequisition = {
        id: `req-${Date.now()}`,
        materialName: action.materialName,
        quantity: action.quantity,
        uom: action.uom,
        urgency: action.urgency,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };
      currentProject = {
        ...currentProject,
        materialRequisitions: [
          newReq,
          ...(currentProject.materialRequisitions || []),
        ],
      };
      break;
    }

    case 'APPROVE_MATERIAL_REQUISITION': {
      const requisitions = (currentProject.materialRequisitions || []).map(
        (r) =>
          r.id === action.requisitionId ? { ...r, status: 'APPROVED' as const } : r
      );
      currentProject = { ...currentProject, materialRequisitions: requisitions };
      break;
    }

    case 'DELIVER_MATERIAL_REQUISITION': {
      const requisitions = (currentProject.materialRequisitions || []).map(
        (r) =>
          r.id === action.requisitionId
            ? { ...r, status: 'DELIVERED' as const }
            : r
      );
      currentProject = { ...currentProject, materialRequisitions: requisitions };
      break;
    }

    case 'APPROVE_MATERIAL_SELECTION': {
      const item = (currentProject.materialSelections || []).find(
        (s) => s.id === action.selectionId
      );
      if (!item || item.status === 'APPROVED_BY_OWNER') {
        break;
      }

      const selections = (currentProject.materialSelections || []).map((s) =>
        s.id === action.selectionId
          ? { ...s, status: 'APPROVED_BY_OWNER' as const }
          : s
      );

      let updatedProject: Project = {
        ...currentProject,
        materialSelections: selections,
      };

      // If price exceeds base allowance, automatically create AND apply a Change Order to Finishing stage
      if (item.selectedPricePerUnit > item.baseAllowancePerUnit) {
        const deltaUnit = item.selectedPricePerUnit - item.baseAllowancePerUnit;
        const totalDelta = deltaUnit * item.volume;
        const finishingStage =
          updatedProject.stages.find((s) => s.wbsCode === '1.7') ||
          updatedProject.stages[updatedProject.stages.length - 1];
        const newCoId = `co-mat-${Date.now()}`;

        updatedProject = {
          ...updatedProject,
          changeOrders: [
            {
              id: newCoId,
              projectId: updatedProject.id,
              stageId: finishingStage.id,
              title: `Addendum Upgrade Material: ${item.name} (${item.brand})`,
              costDelta: totalDelta,
              scheduleDaysDelta: 0,
              status: 'PROPOSED',
            },
            ...updatedProject.changeOrders,
          ],
        };
        updatedProject = applyApprovedChangeOrder(updatedProject, newCoId);
      }

      currentProject = updatedProject;
      break;
    }

    case 'SWITCH_SCENARIO': {
      currentScenarioId = action.scenarioId;
      currentProject = getProjectByScenario(action.scenarioId);
      break;
    }
  }

  currentProject = syncTerminStatuses(currentProject);

  return {
    project: currentProject,
    ews: evaluateProjectEws(currentProject),
    physicalProgress: calculateProjectPhysicalProgress(currentProject.stages),
  };
}
