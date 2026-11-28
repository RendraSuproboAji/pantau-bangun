import { EwsResult, FinancialTx, Project } from './types';
import { calculateProjectPhysicalProgress } from './progress-engine';

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function validateFinancialTxSubmission(
  tx: Omit<FinancialTx, 'id' | 'status' | 'createdAt'>
): void {
  if (tx.amount <= 0) {
    throw new Error('Nominal transaksi harus lebih besar dari Rp 0.');
  }
  if (tx.txType === 'MATERIAL') {
    const hasReceipt =
      typeof tx.receiptPhotoUrl === 'string' && tx.receiptPhotoUrl.trim().length > 0;
    const hasDelivery =
      typeof tx.deliveryPhotoUrl === 'string' && tx.deliveryPhotoUrl.trim().length > 0;
    if (!hasReceipt || !hasDelivery) {
      throw new Error(
        'Pengeluaran material wajib melampirkan 2 foto: Foto Nota Toko dan Foto Material Tiba di Lokasi.'
      );
    }
  }
}

export function evaluateProjectEws(project: Project): EwsResult {
  const finalBudgetCeiling =
    project.initialBudget + project.approvedAddendumAmount;
  const physicalProgress = calculateProjectPhysicalProgress(project.stages);

  const approvedTxs = project.transactions.filter(
    (t) => t.status === 'APPROVED'
  );

  const dpTotal = approvedTxs
    .filter((t) => t.txType === 'DP')
    .reduce((sum, t) => sum + t.amount, 0);

  const nonDpTotal = approvedTxs
    .filter((t) => t.txType !== 'DP')
    .reduce((sum, t) => sum + t.amount, 0);

  const amortizedDp = dpTotal * (physicalProgress / 100);
  const effectiveSpendAmount = Math.round(nonDpTotal + amortizedDp);
  const effectiveSpendPercentage = round2(
    (effectiveSpendAmount / finalBudgetCeiling) * 100
  );
  const gapPercentage = round2(effectiveSpendPercentage - physicalProgress);

  const overBudgetStageNames: string[] = [];
  for (const stage of project.stages) {
    const stageSpend = approvedTxs
      .filter((t) => t.stageId === stage.id && t.txType !== 'DP')
      .reduce((sum, t) => sum + t.amount, 0);
    if (stageSpend > stage.allocatedBudget) {
      overBudgetStageNames.push(stage.name);
    }
  }

  let status: 'GREEN' | 'YELLOW' | 'RED' = 'GREEN';
  let message = 'Proyek Sehat: Serapan anggaran sejalan dengan progres fisik.';

  if (gapPercentage > 15 || overBudgetStageNames.length > 0) {
    status = 'RED';
    message =
      overBudgetStageNames.length > 0
        ? `Bahaya Over-Budget pada tahapan: ${overBudgetStageNames.join(', ')}`
        : `Bahaya: Serapan dana (${effectiveSpendPercentage}%) melampaui progres fisik (${physicalProgress}%) sebesar ${gapPercentage}%.`;
  } else if (gapPercentage > 5) {
    status = 'YELLOW';
    message = `Waspada: Pengeluaran dana (${effectiveSpendPercentage}%) mendahului progres fisik (${physicalProgress}%) sebesar ${gapPercentage}%.`;
  }

  return {
    physicalProgress,
    effectiveSpendPercentage,
    effectiveSpendAmount,
    finalBudgetCeiling,
    gapPercentage,
    overBudgetStageNames,
    status,
    message,
  };
}
