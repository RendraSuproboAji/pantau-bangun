import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  applyApprovedChangeOrder,
  calculatePlannedProgress,
} from '@/domain/progress-engine';
import {
  approveTerminPayment,
  canClaimTermin,
  claimTermin,
  rejectTerminClaim,
} from '@/domain/gatekeeper';
import { createDefaultStages } from '@/domain/templates';
import {
  dispatchProjectAction,
  getProject,
  resetDemoProject,
} from '@/lib/store';
import { POST as analyzeProgressPOST } from '@/app/api/ai/analyze-progress/route';
import { Project } from '@/domain/types';

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: 'p-val',
    name: 'Test Validation Project',
    contractType: 'HYBRID',
    initialBudget: 500_000_000,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 60,
    startDate: '2026-10-01',
    targetEndDate: '2027-04-01',
    stages: createDefaultStages('p-val', 500_000_000),
    transactions: [],
    termins: [
      {
        id: 't-1',
        projectId: 'p-val',
        name: 'Termin 1',
        requiredPhysicalProgress: 0,
        percentageOfContract: 25,
        amount: 125_000_000,
        isRetention: false,
        status: 'CLAIMABLE',
      },
      {
        id: 't-ret',
        projectId: 'p-val',
        name: 'Retensi 5%',
        requiredPhysicalProgress: 0,
        percentageOfContract: 5,
        amount: 25_000_000,
        isRetention: true,
        status: 'LOCKED',
      },
    ],
    punchList: [],
    changeOrders: [
      {
        id: 'co-sched',
        projectId: 'p-val',
        stageId: 'p-val-stage-7',
        title: 'Tambah Kanopi',
        costDelta: 50_000_000,
        scheduleDaysDelta: 10,
        status: 'PROPOSED',
      },
    ],
    ...overrides,
  };
}

describe('Deep Scan Validation Fixes', () => {
  beforeEach(() => {
    resetDemoProject();
    vi.restoreAllMocks();
  });

  it('shifts project.targetEndDate when a Change Order with scheduleDaysDelta is approved', () => {
    const project = makeProject();
    const updated = applyApprovedChangeOrder(project, 'co-sched');
    expect(updated.approvedAddendumAmount).toBe(50_000_000);
    expect(updated.targetEndDate).toBe('2027-04-11');
  });

  it('computes dynamic planned progress between startDate and targetEndDate', () => {
    const mid = new Date('2026-12-31T12:00:00Z');
    const pct = calculatePlannedProgress('2026-10-01', '2027-04-01', mid);
    expect(pct).toBeGreaterThan(45);
    expect(pct).toBeLessThan(55);
  });

  it('blocks retention claim when BAST-1 has not been signed yet', () => {
    const project = makeProject({ bast1CompletedAt: undefined });
    const check = canClaimTermin(project, 't-ret');
    expect(check.allowed).toBe(false);
    expect(check.reason).toMatch(/BAST-1/i);
  });

  it('prevents double-claiming a PENDING_APPROVAL termin and records FinancialTx on APPROVE_TERMIN', () => {
    const project = makeProject();
    const claimed = claimTermin(project, 't-1');
    expect(canClaimTermin(claimed, 't-1').allowed).toBe(false);

    const rejected = rejectTerminClaim(claimed, 't-1');
    expect(rejected.termins.find((t) => t.id === 't-1')?.status).toBe('CLAIMABLE');

    const reclaimed = claimTermin(rejected, 't-1');
    const paid = approveTerminPayment(reclaimed, 't-1');
    expect(paid.termins.find((t) => t.id === 't-1')?.status).toBe('PAID');
    expect(paid.transactions.some((tx) => tx.txType === 'TERMIN' && tx.amount === 125_000_000)).toBe(true);
  });

  it('applies approvedAddendumAmount and targets Finishing stage (1.7) on APPROVE_MATERIAL_SELECTION upgrade', () => {
    const before = getProject();
    const pendingSelection = (before.materialSelections || []).find(
      (s) => s.status === 'PENDING' && s.selectedPricePerUnit > s.baseAllowancePerUnit
    );
    expect(pendingSelection).toBeDefined();

    const expectedDelta =
      (pendingSelection!.selectedPricePerUnit - pendingSelection!.baseAllowancePerUnit) *
      pendingSelection!.volume;

    const after = dispatchProjectAction({
      type: 'APPROVE_MATERIAL_SELECTION',
      selectionId: pendingSelection!.id,
    });

    expect(after.project.approvedAddendumAmount).toBe(
      before.approvedAddendumAmount + expectedDelta
    );
    const createdCo = after.project.changeOrders[0];
    expect(createdCo.status).toBe('APPROVED');
    const finishingStage = after.project.stages.find((s) => s.wbsCode === '1.7');
    expect(createdCo.stageId).toBe(finishingStage?.id);

    // Idempotency: approving the same selection again must not double-addendum
    const afterSecond = dispatchProjectAction({
      type: 'APPROVE_MATERIAL_SELECTION',
      selectionId: pendingSelection!.id,
    });
    expect(afterSecond.project.approvedAddendumAmount).toBe(
      after.project.approvedAddendumAmount
    );
  });

  it('reports source=DEMO_SIMULATED with fallbackReason when OpenRouter live call fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network timeout'));

    const req = new Request('http://localhost/api/ai/analyze-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6',
        wbsCode: '1.3.1',
        taskTitle: 'Kolom struktur utama',
        uom: 'm3',
        plannedVolume: 12,
        apiKey: 'sk-or-v1-failing-key',
      }),
    });

    const res = await analyzeProgressPOST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.source).toBe('DEMO_SIMULATED');
    expect(data.fallbackReason).toMatch(/Network timeout/i);
  });
});
