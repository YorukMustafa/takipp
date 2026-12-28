/**
 * Estimates calories burned from daily walking steps based on body weight.
 * Standard walking energy expenditure: ~0.04 kcal per step at 70 kg, scaling linearly with weight.
 */
export function calculateStepBurnedKcal(steps: number, weightKg: number): number {
  if (!Number.isFinite(steps) || steps <= 0) return 0;
  const safeWeight = Number.isFinite(weightKg) && weightKg > 0 ? Math.max(40, Math.min(180, weightKg)) : 75;
  return Math.round(steps * 0.04 * (safeWeight / 70));
}

/**
 * Estimates walking distance (km) from steps using height-based stride length (~0.415 × height).
 */
export function estimateWalkingKm(steps: number, heightCm = 175): string {
  if (!Number.isFinite(steps) || steps <= 0) return '0.0';
  const safeHeight = Number.isFinite(heightCm) && heightCm > 0 ? Math.max(120, Math.min(230, heightCm)) : 175;
  const strideMeters = (safeHeight * 0.415) / 100;
  return ((steps * strideMeters) / 1000).toFixed(1);
}
