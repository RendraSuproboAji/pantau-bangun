import { describe, it, expect, beforeEach } from 'vitest';
import { resetDemoProject, dispatchProjectAction, getProject } from '@/lib/store';

describe('End-to-End Project Workflow Store & Actions (Section 7.2)', () => {
  beforeEach(() => {
    resetDemoProject();
  });

  it('executes the 2-photo material submission -> owner approval -> EWS update workflow', () => {
    const initial = getProject();
    const stage1Id = initial.stages[0].id;

    const afterSubmit = dispatchProjectAction({
      type: 'SUBMIT_MATERIAL_TX',
      stageId: stage1Id,
      description: 'Pembelian Batu Kali & Semen Pondasi',
      amount: 12_000_000,
      receiptPhotoUrl: 'https://img.test/struk-material.webp',
      deliveryPhotoUrl: 'https://img.test/batu-kali-tiba.webp',
    });

    const newTx = afterSubmit.project.transactions.find(
      (t) => t.description === 'Pembelian Batu Kali & Semen Pondasi'
    );
    expect(newTx?.status).toBe('PENDING');

    const afterApprove = dispatchProjectAction({
      type: 'REVIEW_TX',
      txId: newTx!.id,
      decision: 'APPROVED',
    });

    const approvedTx = afterApprove.project.transactions.find(
      (t) => t.id === newTx!.id
    );
    expect(approvedTx?.status).toBe('APPROVED');
    expect(afterApprove.ews.effectiveSpendAmount).toBeGreaterThan(0);
  });

  it('executes the Punch List defect creation -> contractor fix -> owner close workflow', () => {
    const initial = getProject();
    const afterDefect = dispatchProjectAction({
      type: 'CREATE_PUNCH_ITEM',
      stageId: initial.stages[3].id,
      title: 'Plesteran dinding ruang tamu bergelombang',
      areaLocation: 'Ruang Tamu Lt. 1',
      defectPhotoUrl: 'https://img.test/retak.webp',
    });

    const item = afterDefect.project.punchList[0];
    expect(item.status).toBe('OPEN');

    const afterFix = dispatchProjectAction({
      type: 'SUBMIT_PUNCH_FIX',
      punchId: item.id,
      fixedPhotoUrl: 'https://img.test/sudah-aci-ulang.webp',
    });
    expect(afterFix.project.punchList[0].status).toBe('FIXED_BY_CONTRACTOR');

    const afterVerify = dispatchProjectAction({
      type: 'VERIFY_PUNCH_ITEM',
      punchId: item.id,
    });
    expect(afterVerify.project.punchList[0].status).toBe('VERIFIED_CLOSED');
  });
});
