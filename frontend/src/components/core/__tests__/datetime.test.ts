import { describe, expect, it } from 'vitest';
import { formatDateTime } from '../datetime';

describe('formatDateTime', () => {
  it('formatea solo fecha en el locale indicado, sin corrimiento UTC', () => {
    const expected = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' }).format(new Date(2026, 11, 26));
    expect(formatDateTime('2026-12-26', 'es-CL')).toBe(expected);
    expect(formatDateTime('2026-12-26', 'es-CL')).not.toContain('25');
  });

  it('formatea fecha con hora local (sin offset) como fecha + hora', () => {
    const expected = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' }).format(
      new Date(2026, 11, 26, 15, 30),
    );
    expect(formatDateTime('2026-12-26T15:30:00', 'es-CL')).toBe(expected);
    expect(formatDateTime('2026-12-26T15:30', 'es-CL')).toBe(expected);
  });

  it('convierte instantes con Z a la zona del sistema', () => {
    const iso = '2026-12-26T18:00:00Z';
    const expected = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(
      new Date(iso),
    );
    expect(formatDateTime(iso, 'en-US')).toBe(expected);
  });

  it('respeta el locale configurado en el sistema', () => {
    const en = formatDateTime('2026-12-26', 'en-US');
    const es = formatDateTime('2026-12-26', 'es-CL');
    expect(en).toContain('Dec');
    expect(es).toBe(new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' }).format(new Date(2026, 11, 26)));
    expect(en).not.toBe(es);
  });

  it('devuelve null para valores que no son fechas', () => {
    expect(formatDateTime('2026-12')).toBeNull();
    expect(formatDateTime('hoy es 2026-12-26', 'es-CL')).toBeNull();
    expect(formatDateTime(1766732400000)).toBeNull();
    expect(formatDateTime(42)).toBeNull();
    expect(formatDateTime(null)).toBeNull();
    expect(formatDateTime(undefined)).toBeNull();
    expect(formatDateTime({ date: '2026-12-26' })).toBeNull();
  });
});
