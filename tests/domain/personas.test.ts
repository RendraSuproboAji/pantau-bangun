import { describe, it, expect } from 'vitest';
import { OWNER_PERSONAS, MANDOR_PERSONAS } from '@/domain/personas';
import { getProjectByScenario } from '@/domain/scenario-presets';

describe('User & Mandor Personas Specifications', () => {
  it('provides at least 4 realistic Owner personas with assigned scenarios and budgets', () => {
    expect(OWNER_PERSONAS.length).toBeGreaterThanOrEqual(4);

    const dedy = OWNER_PERSONAS.find((o) => o.id === 'owner-dedy');
    expect(dedy).toBeDefined();
    expect(dedy?.name).toContain('Pak Dedy');
    expect(dedy?.scenarioId).toBe('ON_TRACK');

    const susi = OWNER_PERSONAS.find((o) => o.id === 'owner-susi');
    expect(susi).toBeDefined();
    expect(susi?.name).toContain('Ibu Susi');
    expect(susi?.scenarioId).toBe('COST_OVERRUN');

    const hendra = OWNER_PERSONAS.find((o) => o.id === 'owner-hendra');
    expect(hendra).toBeDefined();
    expect(hendra?.name).toContain('Pak Hendra');
    expect(hendra?.scenarioId).toBe('WEATHER_DELAY');

    const adrian = OWNER_PERSONAS.find((o) => o.id === 'owner-adrian');
    expect(adrian).toBeDefined();
    expect(adrian?.name).toContain('Pak Adrian');
    expect(adrian?.scenarioId).toBe('RETENTION_LOCKED');
  });

  it('provides at least 4 realistic Mandor personas with assigned project sites', () => {
    expect(MANDOR_PERSONAS.length).toBeGreaterThanOrEqual(4);

    const wardi = MANDOR_PERSONAS.find((m) => m.id === 'mandor-wardi');
    expect(wardi).toBeDefined();
    expect(wardi?.name).toBe('Pak Wardi');
    expect(wardi?.specialty).toContain('Struktur');

    const daryono = MANDOR_PERSONAS.find((m) => m.id === 'mandor-daryono');
    expect(daryono).toBeDefined();
    expect(daryono?.name).toBe('Pak Daryono');
    expect(daryono?.scenarioId).toBe('WEATHER_DELAY');

    const syukur = MANDOR_PERSONAS.find((m) => m.id === 'mandor-syukur');
    expect(syukur).toBeDefined();
    expect(syukur?.name).toBe('Pak Syukur');
    expect(syukur?.scenarioId).toBe('COST_OVERRUN');

    const maryadi = MANDOR_PERSONAS.find((m) => m.id === 'mandor-maryadi');
    expect(maryadi).toBeDefined();
    expect(maryadi?.name).toBe('Pak Maryadi');
    expect(maryadi?.scenarioId).toBe('RETENTION_LOCKED');
  });

  it('ensures each persona scenario produces a valid project model', () => {
    for (const owner of OWNER_PERSONAS) {
      const project = getProjectByScenario(owner.scenarioId);
      expect(project).toBeDefined();
      expect(project.stages.length).toBeGreaterThan(0);
      expect(project.termins.length).toBeGreaterThan(0);
    }

    for (const mandor of MANDOR_PERSONAS) {
      const project = getProjectByScenario(mandor.scenarioId);
      expect(project).toBeDefined();
      expect(project.stages.length).toBeGreaterThan(0);
    }
  });
});
