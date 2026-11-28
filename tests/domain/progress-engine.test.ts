import { describe, it, expect } from 'vitest';
import { createDefaultStages } from '@/domain/templates';
import {
  calculateStageClaimedProgress,
  calculateStageProgress,
  calculateProjectPhysicalProgress,
  calculateTaskWbsMetrics,
  submitMandorTaskOpname,
  updateTaskProgressWithPhoto,
  verifyMandorTaskOpname,
  applyApprovedChangeOrder,
} from '@/domain/progress-engine';
import { Project } from '@/domain/types';

describe('Progress & S-Curve Engine (Modul 2 & Modul 6)', () => {
  it('blocks task progress update when photoUrl is empty (FR-2.1)', () => {
    const stages = createDefaultStages('p1', 500_000_000);
    const stage1 = stages[0]; // 5% weight, 2 tasks (40%, 60%)

    expect(() =>
      updateTaskProgressWithPhoto(stage1, stage1.tasks[0].id, 100, '')
    ).toThrow(/Wajib mengunggah minimal 1 foto bukti lapangan/i);
  });

  it('computes stage and weighted project physical progress accurately (FR-4.1)', () => {
    const stages = createDefaultStages('p1', 500_000_000);
    stages[0] = updateTaskProgressWithPhoto(
      stages[0],
      stages[0].tasks[0].id,
      100,
      'https://img.test/1.webp'
    );
    stages[0] = updateTaskProgressWithPhoto(
      stages[0],
      stages[0].tasks[1].id,
      100,
      'https://img.test/2.webp'
    );
    expect(calculateStageProgress(stages[0])).toBe(100);

    stages[1] = updateTaskProgressWithPhoto(
      stages[1],
      stages[1].tasks[0].id,
      50,
      'https://img.test/3.webp'
    );
    expect(calculateStageProgress(stages[1])).toBe(25);
    expect(calculateProjectPhysicalProgress(stages)).toBe(8.75);
  });

  it('renormalizes stage weights to 100% and updates budget ceiling when a Change Order is approved (FR-6.2)', () => {
    const stages = createDefaultStages('p1', 400_000_000);
    const project: Project = {
      id: 'p1',
      name: 'Rumah Tumbuh Bintaro',
      contractType: 'TURNKEY',
      initialBudget: 400_000_000,
      approvedAddendumAmount: 0,
      dpPercentage: 20,
      retentionPercentage: 5,
      retentionPeriodDays: 60,
      startDate: '2026-11-01',
      targetEndDate: '2027-05-01',
      stages,
      transactions: [],
      termins: [],
      punchList: [],
      changeOrders: [
        {
          id: 'co-1',
          projectId: 'p1',
          stageId: stages[6].id,
          title: 'Upgrade Granit 80x80 & Tambah Kanopi',
          costDelta: 100_000_000,
          scheduleDaysDelta: 14,
          status: 'PROPOSED',
        },
      ],
    };

    const updated = applyApprovedChangeOrder(project, 'co-1');
    expect(updated.approvedAddendumAmount).toBe(100_000_000);
    expect(updated.stages[6].allocatedBudget).toBe(180_000_000);
    expect(updated.stages[6].weightPercentage).toBe(36);

    const totalWeight = updated.stages.reduce((s, st) => s + st.weightPercentage, 0);
    expect(Math.round(totalWeight * 100) / 100).toBe(100);
  });

  it('tracks Dual-Role WBS Volume Opname (Mandor Claimed vs Owner Verified) and Earned Weight (FR-2.4 to FR-2.6)', () => {
    const stages = createDefaultStages('p1', 500_000_000);
    // Stage 3 (WBS 1.3, weight 25%), Task 1 (WBS 1.3.1 Kolom, weight 40% in stage = 10% of project, plannedVolume = 12 m3)
    const stage3 = stages[2];
    const task1 = stage3.tasks[0];
    expect(task1.wbsCode).toBe('1.3.1');
    expect(task1.ahspCode).toBe('AHSP A.4.1.1.17');

    // Mandor submits opname of 6 m3 out of 12 m3 (50% claimed)
    const afterClaim = submitMandorTaskOpname(
      stage3,
      task1.id,
      6,
      'https://img.test/kolom.webp'
    );
    expect(afterClaim.tasks[0].status).toBe('PENDING_REVIEW');
    expect(afterClaim.tasks[0].pendingMandorProgress).toBe(50);
    expect(afterClaim.tasks[0].progressPercentage).toBe(0);
    expect(calculateStageProgress(afterClaim)).toBe(0);
    expect(calculateStageClaimedProgress(afterClaim)).toBe(20); // 50% of 40% task weight

    const metricsBefore = calculateTaskWbsMetrics(afterClaim, afterClaim.tasks[0]);
    expect(metricsBefore.projectWeightPct).toBe(10);
    expect(metricsBefore.earnedWeightPct).toBe(0);
    expect(metricsBefore.claimedWeightPct).toBe(5);

    // Owner verifies the WBS task opname
    const afterVerify = verifyMandorTaskOpname(afterClaim, task1.id);
    expect(afterVerify.tasks[0].status).toBe('VERIFIED');
    expect(afterVerify.tasks[0].progressPercentage).toBe(50);
    expect(afterVerify.tasks[0].pendingMandorProgress).toBeUndefined();
    expect(calculateStageProgress(afterVerify)).toBe(20);

    const metricsAfter = calculateTaskWbsMetrics(afterVerify, afterVerify.tasks[0]);
    expect(metricsAfter.earnedWeightPct).toBe(5);
  });
});
