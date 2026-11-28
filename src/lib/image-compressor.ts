const MAX_TARGET_KB = 300;

export function validateAndEstimateCompression(fileSizeBytes: number): {
  targetKb: number;
  qualityRatio: number;
} {
  if (fileSizeBytes <= 0) {
    throw new Error('Ukuran file foto tidak valid.');
  }
  const inputKb = fileSizeBytes / 1024;
  if (inputKb <= MAX_TARGET_KB) {
    return { targetKb: Math.round(inputKb), qualityRatio: 0.92 };
  }
  const ratio = Math.max(0.15, Math.min(0.85, MAX_TARGET_KB / inputKb));
  return {
    targetKb: MAX_TARGET_KB,
    qualityRatio: Math.round(ratio * 100) / 100,
  };
}
