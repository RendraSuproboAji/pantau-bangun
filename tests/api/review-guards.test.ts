import { describe, it, expect, beforeEach } from 'vitest';
import { resetDemoProject, dispatchProjectAction, getProject } from '@/lib/store';

describe('Review guards (hasil review ulang Nov 2026)', () => {
  beforeEach(() => {
    resetDemoProject();
  });

  it('menolak penutupan komplain yang belum ada foto perbaikan (closed-loop punch list)', () => {
    const { project } = dispatchProjectAction({
      type: 'CREATE_PUNCH_ITEM',
      stageId: getProject().stages[6].id,
      title: 'Keramik kopong',
      areaLocation: 'KM Utama',
      defectPhotoUrl: 'https://img.test/defect.webp',
    });
    const id = project.punchList[0].id;
    expect(() =>
      dispatchProjectAction({ type: 'VERIFY_PUNCH_ITEM', punchId: id })
    ).toThrow(/foto bukti perbaikan/);
    expect(getProject().punchList[0].status).toBe('OPEN');
  });

  it('menolak verifikasi komplain yang tidak ada', () => {
    expect(() =>
      dispatchProjectAction({ type: 'VERIFY_PUNCH_ITEM', punchId: 'nope' })
    ).toThrow(/tidak ditemukan/);
  });

  it('menolak kasbon bernilai nol/negatif', () => {
    const workerId = getProject().workers![0].id;
    expect(() =>
      dispatchProjectAction({ type: 'RECORD_WORKER_KASBON', workerId, amount: 0 })
    ).toThrow();
    expect(() =>
      dispatchProjectAction({ type: 'RECORD_WORKER_KASBON', workerId, amount: -50_000 })
    ).toThrow();
  });

  it('menolak hari kerja di luar rentang 0–31', () => {
    const workerId = getProject().workers![0].id;
    expect(() =>
      dispatchProjectAction({ type: 'UPDATE_WORKER_ATTENDANCE', workerId, daysWorked: -1 })
    ).toThrow();
    expect(() =>
      dispatchProjectAction({ type: 'UPDATE_WORKER_ATTENDANCE', workerId, daysWorked: 40 })
    ).toThrow();
    const ok = dispatchProjectAction({ type: 'UPDATE_WORKER_ATTENDANCE', workerId, daysWorked: 6 });
    expect(ok.project.workers![0].daysWorked).toBe(6);
  });
});
