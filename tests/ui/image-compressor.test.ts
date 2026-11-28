import { describe, it, expect } from 'vitest';
import { validateAndEstimateCompression } from '@/lib/image-compressor';

describe('Client-Side Image Compression Estimator (FR-2.2)', () => {
  it('compresses large 8MB camera photos down to <= 300KB target', () => {
    const eightMb = 8 * 1024 * 1024;
    const plan = validateAndEstimateCompression(eightMb);
    expect(plan.targetKb).toBeLessThanOrEqual(300);
    expect(plan.qualityRatio).toBeGreaterThan(0);
    expect(plan.qualityRatio).toBeLessThan(1);
  });
});
