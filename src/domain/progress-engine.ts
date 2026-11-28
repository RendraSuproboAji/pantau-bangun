import { ConstructionStage, Project, StageTask } from './types';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateStageProgress(stage: ConstructionStage): number {
  const raw = stage.tasks.reduce(
    (acc, task) => acc + (task.progressPercentage * task.taskWeightInStage) / 100,
    0
  );
  return round2(raw);
}

export function calculateStageClaimedProgress(stage: ConstructionStage): number {
  const raw = stage.tasks.reduce((acc, task) => {
    const effectiveTaskPct =
      task.pendingMandorProgress !== undefined
        ? Math.max(task.progressPercentage, task.pendingMandorProgress)
        : task.progressPercentage;
    return acc + (effectiveTaskPct * task.taskWeightInStage) / 100;
  }, 0);
  return round2(raw);
}

export function calculateTaskWbsMetrics(
  stage: ConstructionStage,
  task: StageTask
): {
  projectWeightPct: number;
  earnedWeightPct: number;
  claimedWeightPct: number;
} {
  const projectWeightPct = round2(
    (stage.weightPercentage * task.taskWeightInStage) / 100
  );
  const earnedWeightPct = round2(
    (projectWeightPct * task.progressPercentage) / 100
  );
  const claimedPct =
    task.pendingMandorProgress !== undefined
      ? Math.max(task.progressPercentage, task.pendingMandorProgress)
      : task.progressPercentage;
  const claimedWeightPct = round2((projectWeightPct * claimedPct) / 100);
  return { projectWeightPct, earnedWeightPct, claimedWeightPct };
}

export function calculateProjectPhysicalProgress(
  stages: ConstructionStage[]
): number {
  const raw = stages.reduce((acc, stage) => {
    const stageProg = calculateStageProgress(stage);
    return acc + (stageProg * stage.weightPercentage) / 100;
  }, 0);
  return round2(raw);
}

export function updateTaskProgressWithPhoto(
  stage: ConstructionStage,
  taskId: string,
  newProgress: number,
  photoUrl: string
): ConstructionStage {
  if (!photoUrl || photoUrl.trim().length === 0) {
    throw new Error(
      'Wajib mengunggah minimal 1 foto bukti lapangan terbaru untuk memperbarui progres.'
    );
  }
  if (newProgress < 0 || newProgress > 100) {
    throw new Error('Persentase progres harus berada di antara 0 dan 100.');
  }

  return {
    ...stage,
    tasks: stage.tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            progressPercentage: newProgress,
            pendingMandorProgress: undefined,
            actualVolume: round2((task.plannedVolume * newProgress) / 100),
            status: 'VERIFIED',
            latestPhotoUrl: photoUrl.trim(),
            updatedAt: new Date().toISOString(),
          }
        : task
    ),
  };
}

export function submitMandorTaskOpname(
  stage: ConstructionStage,
  taskId: string,
  newActualVolume: number,
  photoUrl: string
): ConstructionStage {
  if (!photoUrl || photoUrl.trim().length === 0) {
    throw new Error(
      'Wajib mengunggah minimal 1 foto bukti lapangan terbaru untuk mengajukan opname WBS.'
    );
  }
  if (newActualVolume < 0) {
    throw new Error('Volume terpasang tidak boleh negatif.');
  }

  return {
    ...stage,
    tasks: stage.tasks.map((task) => {
      if (task.id !== taskId) return task;
      const cappedVolume = Math.min(task.plannedVolume, round2(newActualVolume));
      const claimedPct =
        task.plannedVolume > 0
          ? Math.min(100, round2((cappedVolume / task.plannedVolume) * 100))
          : 100;
      return {
        ...task,
        actualVolume: cappedVolume,
        pendingMandorProgress: claimedPct,
        status: 'PENDING_REVIEW',
        latestPhotoUrl: photoUrl.trim(),
        updatedAt: new Date().toISOString(),
      };
    }),
  };
}

export function verifyMandorTaskOpname(
  stage: ConstructionStage,
  taskId: string
): ConstructionStage {
  return {
    ...stage,
    tasks: stage.tasks.map((task) => {
      if (task.id !== taskId) return task;
      const verifiedPct =
        task.pendingMandorProgress !== undefined
          ? task.pendingMandorProgress
          : task.progressPercentage;
      return {
        ...task,
        progressPercentage: verifiedPct,
        pendingMandorProgress: undefined,
        status: 'VERIFIED',
        updatedAt: new Date().toISOString(),
      };
    }),
  };
}

export function calculatePlannedProgress(
  startDate: string,
  targetEndDate: string,
  now: Date = new Date()
): number {
  const start = new Date(startDate).getTime();
  const end = new Date(targetEndDate).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return 0;
  }
  const elapsed = now.getTime() - start;
  const ratio = Math.min(1, Math.max(0, elapsed / (end - start)));
  return round2(ratio * 100);
}

export function applyApprovedChangeOrder(
  project: Project,
  changeOrderId: string
): Project {
  const co = project.changeOrders.find((c) => c.id === changeOrderId);
  if (!co) {
    throw new Error(`Change Order ${changeOrderId} tidak ditemukan.`);
  }
  if (co.status === 'APPROVED') {
    return project;
  }

  const newAddendumTotal = project.approvedAddendumAmount + co.costDelta;
  const newTotalBudget = project.initialBudget + newAddendumTotal;
  if (newTotalBudget <= 0) {
    throw new Error('Total anggaran proyek setelah addendum harus lebih besar dari Rp 0.');
  }

  const updatedStages = project.stages.map((stage) => {
    const newAllocated =
      stage.id === co.stageId
        ? stage.allocatedBudget + co.costDelta
        : stage.allocatedBudget;
    return {
      ...stage,
      allocatedBudget: newAllocated,
      weightPercentage: round2((newAllocated / newTotalBudget) * 100),
    };
  });

  const sumExceptLast = updatedStages
    .slice(0, -1)
    .reduce((acc, s) => acc + s.weightPercentage, 0);
  if (updatedStages.length > 0) {
    updatedStages[updatedStages.length - 1].weightPercentage = round2(
      100 - sumExceptLast
    );
  }

  let updatedTargetEndDate = project.targetEndDate;
  if (co.scheduleDaysDelta !== 0 && project.targetEndDate) {
    const parsedEnd = new Date(project.targetEndDate);
    if (!Number.isNaN(parsedEnd.getTime())) {
      parsedEnd.setUTCDate(parsedEnd.getUTCDate() + co.scheduleDaysDelta);
      updatedTargetEndDate = parsedEnd.toISOString().slice(0, 10);
    }
  }

  return {
    ...project,
    approvedAddendumAmount: newAddendumTotal,
    targetEndDate: updatedTargetEndDate,
    stages: updatedStages,
    changeOrders: project.changeOrders.map((c) =>
      c.id === changeOrderId ? { ...c, status: 'APPROVED' } : c
    ),
  };
}
