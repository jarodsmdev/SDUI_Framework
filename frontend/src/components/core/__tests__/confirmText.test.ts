import { describe, expect, it } from 'vitest';
import { matchesRequiredText } from '../confirmText';

describe('matchesRequiredText', () => {
  it('compara sin distinguir mayúsculas por defecto y recorta espacios', () => {
    expect(matchesRequiredText('ELIMINAR', 'eliminar')).toBe(true);
    expect(matchesRequiredText('  eliminar  ', 'eliminar')).toBe(true);
    expect(matchesRequiredText('Eliminar', 'ELIMINAR')).toBe(true);
  });

  it('distingue mayúsculas cuando caseSensitive es true', () => {
    expect(matchesRequiredText('ELIMINAR', 'eliminar', true)).toBe(false);
    expect(matchesRequiredText('eliminar', 'eliminar', true)).toBe(true);
  });

  it('rechaza texto vacío o requerido vacío', () => {
    expect(matchesRequiredText('', 'eliminar')).toBe(false);
    expect(matchesRequiredText('   ', 'eliminar')).toBe(false);
    expect(matchesRequiredText('x', '')).toBe(false);
    expect(matchesRequiredText('x', '   ')).toBe(false);
  });

  it('rechaza textos que no coinciden', () => {
    expect(matchesRequiredText('elimina', 'eliminar')).toBe(false);
    expect(matchesRequiredText('eliminar!', 'eliminar')).toBe(false);
  });
});
