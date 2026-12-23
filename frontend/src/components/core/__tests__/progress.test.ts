import { describe, expect, it } from 'vitest';
import { computeProgressPercent } from '../progress';

describe('computeProgressPercent', () => {
  it('calcula el porcentaje redondeado', () => {
    expect(computeProgressPercent(25, 100)).toBe(25);
    expect(computeProgressPercent(1, 3)).toBe(33);
    expect(computeProgressPercent(2, 3)).toBe(67);
  });

  it('recorta al rango 0-100', () => {
    expect(computeProgressPercent(-10, 100)).toBe(0);
    expect(computeProgressPercent(150, 100)).toBe(100);
    expect(computeProgressPercent(0, 100)).toBe(0);
  });

  it('usa max seguro cuando max no es positivo o value no es finito', () => {
    expect(computeProgressPercent(50, 0)).toBe(50);
    expect(computeProgressPercent(50, -5)).toBe(50);
    expect(computeProgressPercent(Number.NaN, 100)).toBe(0);
    expect(computeProgressPercent(Number.POSITIVE_INFINITY, 100)).toBe(0);
  });
});
