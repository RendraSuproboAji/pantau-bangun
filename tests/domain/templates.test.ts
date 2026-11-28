import { describe, it, expect } from 'vitest';
import { createDefaultStages } from '@/domain/templates';

describe('Residential Construction Stage Templates (FR-1.2)', () => {
  it('creates 7 standard residential stages whose weights sum to exactly 100%', () => {
    const stages = createDefaultStages('proj-1', 500_000_000);
    expect(stages).toHaveLength(7);

    const totalWeight = stages.reduce((acc, s) => acc + s.weightPercentage, 0);
    expect(totalWeight).toBe(100);

    const totalAllocated = stages.reduce((acc, s) => acc + s.allocatedBudget, 0);
    expect(totalAllocated).toBe(500_000_000);

    for (const stage of stages) {
      expect(stage.tasks.length).toBeGreaterThan(0);
      const taskWeightSum = stage.tasks.reduce((sum, t) => sum + t.taskWeightInStage, 0);
      expect(taskWeightSum).toBe(100);
    }
  });
});
