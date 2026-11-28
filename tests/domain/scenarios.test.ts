import { describe, it, expect } from 'vitest';
import {
  createOnTrackScenario,
  createWeatherDelayScenario,
  createCostOverrunScenario,
  createRetentionLockedScenario,
  getProjectByScenario,
  SCENARIO_METAS,
} from '@/domain/scenario-presets';
import { evaluateProjectEws } from '@/domain/finance-engine';
import { calculateProjectPhysicalProgress } from '@/domain/progress-engine';
import { canClaimTermin } from '@/domain/gatekeeper';

describe('Multi-Scenario Construction Benchmarks & EWS Evaluation', () => {
  it('provides 4 official scenario presets with valid metadata', () => {
    expect(SCENARIO_METAS).toHaveLength(4);
    const ids = SCENARIO_METAS.map((s) => s.id);
    expect(ids).toContain('ON_TRACK');
    expect(ids).toContain('WEATHER_DELAY');
    expect(ids).toContain('COST_OVERRUN');
    expect(ids).toContain('RETENTION_LOCKED');
  });

  it('Scenario 1 (On-Track): Progres fisik 20% & EWS Hijau', () => {
    const project = createOnTrackScenario();
    const progress = calculateProjectPhysicalProgress(project.stages);
    const ews = evaluateProjectEws(project);

    expect(progress).toBe(20);
    expect(ews.status).toBe('GREEN');
    expect(project.termins[1].status).toBe('CLAIMABLE'); // Termin 1 siap diklaim
  });

  it('Scenario 2 (Weather Delay): Keterlambatan jadwal akibat cuaca hujan & material SOS', () => {
    const project = createWeatherDelayScenario();
    const progress = calculateProjectPhysicalProgress(project.stages);
    const ews = evaluateProjectEws(project);

    expect(progress).toBe(32);
    expect(project.siteLogs?.[0].weather).toBe('HUJAN_LEBAT');
    expect(project.materialRequisitions?.some((r) => r.urgency === 'HARI_INI')).toBe(true);
    // Termin 2 terkunci karena butuh 50%
    expect(project.termins[2].status).toBe('LOCKED');
  });

  it('Scenario 3 (Cost Overrun): Pembengkakan biaya finishing & addendum', () => {
    const project = createCostOverrunScenario();
    const progress = calculateProjectPhysicalProgress(project.stages);
    const ews = evaluateProjectEws(project);

    expect(progress).toBe(75);
    // Realisasi kas sangat tinggi sehingga memicu EWS RED
    expect(ews.status).toBe('RED');
    expect(project.materialSelections?.length).toBeGreaterThan(0);
  });

  it('Scenario 4 (Retention Locked): Progres 100% namun klaim Retensi 5% DITOLAK karena komplain aktif', () => {
    const project = createRetentionLockedScenario();
    const progress = calculateProjectPhysicalProgress(project.stages);
    expect(progress).toBe(100);

    // Temukan termin retensi
    const retentionTermin = project.termins.find((t) => t.isRetention)!;
    expect(retentionTermin).toBeDefined();

    // Verifikasi Gatekeeper menolak klaim retensi karena ada punch list aktif
    const claimCheck = canClaimTermin(project, retentionTermin.id);
    expect(claimCheck.allowed).toBe(false);
    expect(claimCheck.reason).toContain('Dana Retensi terkunci');
  });
});
