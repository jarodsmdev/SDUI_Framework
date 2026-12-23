export function computeProgressPercent(value: number, max: number): number {
  const safeMax = max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? value : 0;
  const raw = (safeValue / safeMax) * 100;
  return Math.min(100, Math.max(0, Math.round(raw)));
}
