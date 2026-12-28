/**
 * Estimates calories burned from daily walking steps based on body weight.
 * Standard walking energy expenditure: ~0.04 kcal per step at 70 kg, scaling linearly with weight.
 */
export function calculateStepBurnedKcal(steps: number, weightKg: number): number {
  if (!Number.isFinite(steps) || steps <= 0) return 0;
  const safeWeight = Number.isFinite(weightKg) && weightKg > 0 ? Math.max(40, Math.min(180, weightKg)) : 75;
  return Math.round(steps * 0.04 * (safeWeight / 70));
}

export function estimateWalkingKm(steps: number): string {
  if (!Number.isFinite(steps) || steps <= 0) return '0.0';
  return ((steps * 0.74) / 1000).toFixed(1);
}
