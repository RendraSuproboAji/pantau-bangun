import { describe, it, expect } from 'vitest';
import { createDefaultStages } from '@/domain/templates';
import { updateTaskProgressWithPhoto } from '@/domain/progress-engine';
import { canClaimTermin, claimTermin } from '@/domain/gatekeeper';
import { Project } from '@/domain/types';

function createTurnkeyProject(): Project {
  return {
    id: 'p-turnkey',
    name: 'Bangun Rumah BSD',
    contractType: 'TURNKEY',
    initialBudget: 600_000_000,
    approvedAddendumAmount: 0,
    dpPercentage: 20,
    retentionPercentage: 5,
    retentionPeriodDays: 60,
    startDate: '2026-11-01',
    targetEndDate: '2027-05-01',
    bast1CompletedAt: '2027-05-01',
    stages: createDefaultStages('p-turnkey', 600_000_000),
    transactions: [],
    termins: [
      {
        id: 'term-1',
        projectId: 'p-turnkey',
        name: 'Termin 1 (Syarat Progres 20%)',
        requiredPhysicalProgress: 20,
        percentageOfContract: 25,
        amount: 150_000_000,
        isRetention: false,
        status: 'LOCKED',
      },
      {
        id: 'term-retensi',
        projectId: 'p-turnkey',
        name: 'Dana Retensi Pemeliharaan (5%)',
        requiredPhysicalProgress: 100,
        percentageOfContract: 5,
        amount: 30_000_000,
        isRetention: true,
        status: 'LOCKED',
      },
    ],
    punchList: [
      {
        id: 'pl-1',
        projectId: 'p-turnkey',
        stageId: 'p-turnkey-stage-7',
        title: 'Keramik kamar mandi utama kopong 3 keping',
        areaLocation: 'Kamar Mandi Utama Lt. 2',
        defectPhotoUrl: 'https://img.test/defect1.webp',
        status: 'OPEN',
        createdAt: '2027-05-02T10:00:00Z',
      },
    ],
    changeOrders: [],
  };
}

describe('Milestone Draw Gatekeeper & Punch List Retention Lock (FR-3.1 & FR-5.3)', () => {
  it('blocks Termin 1 claim when physical progress is below 20%, and unlocks once >= 20%', () => {
    const project = createTurnkeyProject();
    const checkBefore = canClaimTermin(project, 'term-1');
    expect(checkBefore.allowed).toBe(false);
    expect(checkBefore.reason).toMatch(/Progres fisik saat ini \(0%\) belum mencapai syarat minimal 20%/i);

    for (const sIdx of [0, 1]) {
      for (const task of project.stages[sIdx].tasks) {
        project.stages[sIdx] = updateTaskProgressWithPhoto(
          project.stages[sIdx],
          task.id,
          100,
          'https://img.test/done.webp'
        );
      }
    }

    const checkAfter = canClaimTermin(project, 'term-1');
    expect(checkAfter.allowed).toBe(true);

    const updated = claimTermin(project, 'term-1');
    expect(updated.termins.find((t) => t.id === 'term-1')?.status).toBe(
      'PENDING_APPROVAL'
    );
  });

  it('locks Retention Termin even at 100% progress if any Punch List item is not VERIFIED_CLOSED', () => {
    const project = createTurnkeyProject();
    project.stages = project.stages.map((stage) => {
      let s = stage;
      for (const t of stage.tasks) {
        s = updateTaskProgressWithPhoto(s, t.id, 100, 'https://img.test/ok.webp');
      }
      return s;
    });

    const afterRetentionDate = new Date('2027-07-15T00:00:00Z');
    const blockedByPunchList = canClaimTermin(
      project,
      'term-retensi',
      afterRetentionDate
    );
    expect(blockedByPunchList.allowed).toBe(false);
    expect(blockedByPunchList.reason).toMatch(/Masih ada 1 item komplain \(Punch List\)/i);

    project.punchList[0].status = 'VERIFIED_CLOSED';
    project.punchList[0].fixedPhotoUrl = 'https://img.test/fixed.webp';

    const unlocked = canClaimTermin(
      project,
      'term-retensi',
      afterRetentionDate
    );
    expect(unlocked.allowed).toBe(true);
  });
});
