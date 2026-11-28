import { describe, it, expect } from 'vitest';
import { createDefaultStages } from '@/domain/templates';
import { updateTaskProgressWithPhoto } from '@/domain/progress-engine';
import {
  validateFinancialTxSubmission,
  evaluateProjectEws,
} from '@/domain/finance-engine';
import { Project } from '@/domain/types';

function makeSampleProject(): Project {
  return {
    id: 'p1',
    name: 'Renovasi Rumah Depok',
    contractType: 'COST_PLUS',
    initialBudget: 500_000_000,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 60,
    startDate: '2026-11-01',
    targetEndDate: '2027-04-01',
    stages: createDefaultStages('p1', 500_000_000),
    transactions: [],
    termins: [],
    punchList: [],
    changeOrders: [],
  };
}

describe('Dual-Ledger Finance Engine & Early Warning System (Modul 3 & Modul 4)', () => {
  it('enforces the 2-Photo Rule (Receipt + Material Delivery) for MATERIAL transactions (FR-3.2)', () => {
    expect(() =>
      validateFinancialTxSubmission({
        projectId: 'p1',
        stageId: 'p1-stage-1',
        txType: 'MATERIAL',
        description: 'Beli 50 sak semen Tiga Roda',
        amount: 3_250_000,
        receiptPhotoUrl: 'https://img.test/nota.webp',
        deliveryPhotoUrl: '',
      })
    ).toThrow(/wajib melampirkan 2 foto: Foto Nota Toko dan Foto Material Tiba di Lokasi/i);

    expect(() =>
      validateFinancialTxSubmission({
        projectId: 'p1',
        stageId: 'p1-stage-1',
        txType: 'MATERIAL',
        description: 'Beli 50 sak semen Tiga Roda',
        amount: 3_250_000,
        receiptPhotoUrl: 'https://img.test/nota.webp',
        deliveryPhotoUrl: 'https://img.test/semen-turun.webp',
      })
    ).not.toThrow();
  });

  it('does not trigger a false-alarm RED status on Day 1 when a 20% DP is paid (FR-4.1)', () => {
    const project = makeSampleProject();
    project.transactions.push({
      id: 'tx-dp',
      projectId: 'p1',
      txType: 'DP',
      description: 'DP Kontraktor 20%',
      amount: 100_000_000,
      status: 'APPROVED',
      createdAt: '2026-11-01T08:00:00Z',
    });

    const ews = evaluateProjectEws(project);
    expect(ews.physicalProgress).toBe(0);
    expect(ews.effectiveSpendPercentage).toBe(0);
    expect(ews.status).toBe('GREEN');
  });

  it('transitions EWS from GREEN to YELLOW (5%..15% gap) and RED (>15% gap or stage over-budget) (FR-4.2)', () => {
    const project = makeSampleProject();
    project.stages[0] = updateTaskProgressWithPhoto(
      project.stages[0],
      project.stages[0].tasks[0].id,
      100,
      'https://img.test/p1.webp'
    );
    project.stages[0] = updateTaskProgressWithPhoto(
      project.stages[0],
      project.stages[0].tasks[1].id,
      100,
      'https://img.test/p2.webp'
    );

    project.transactions.push({
      id: 'tx-1',
      projectId: 'p1',
      stageId: project.stages[1].id,
      txType: 'MATERIAL',
      description: 'Besi & Beton Pondasi',
      amount: 75_000_000,
      receiptPhotoUrl: 'https://img.test/n1.webp',
      deliveryPhotoUrl: 'https://img.test/d1.webp',
      status: 'APPROVED',
      createdAt: '2026-11-05T08:00:00Z',
    });

    const yellowEws = evaluateProjectEws(project);
    expect(yellowEws.physicalProgress).toBe(5);
    expect(yellowEws.effectiveSpendPercentage).toBe(15);
    expect(yellowEws.gapPercentage).toBe(10);
    expect(yellowEws.status).toBe('YELLOW');

    project.transactions.push({
      id: 'tx-2',
      projectId: 'p1',
      stageId: project.stages[1].id,
      txType: 'LABOR',
      description: 'Upah tukang pondasi minggu 2',
      amount: 10_000_000,
      status: 'APPROVED',
      createdAt: '2026-11-12T08:00:00Z',
    });

    const redEws = evaluateProjectEws(project);
    expect(redEws.status).toBe('RED');
    expect(redEws.overBudgetStageNames).toContain(project.stages[1].name);
  });
});
