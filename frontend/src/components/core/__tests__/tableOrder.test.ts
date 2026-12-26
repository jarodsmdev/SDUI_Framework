import { describe, expect, it } from 'vitest';
import { moveColumn, nextSort, sortRows } from '../tableOrder';

describe('nextSort', () => {
  it('cicla asc -> desc -> null por columna', () => {
    expect(nextSort(null, 'a')).toEqual({ key: 'a', dir: 'asc' });
    expect(nextSort({ key: 'a', dir: 'asc' }, 'a')).toEqual({ key: 'a', dir: 'desc' });
    expect(nextSort({ key: 'a', dir: 'desc' }, 'a')).toBeNull();
  });

  it('al cambiar de columna inicia en asc', () => {
    expect(nextSort({ key: 'a', dir: 'desc' }, 'b')).toEqual({ key: 'b', dir: 'asc' });
  });
});

describe('sortRows', () => {
  const rows = [
    { id: 3, name: 'naranja', active: true, note: null },
    { id: 10, name: 'manzana', active: false, note: 'x' },
    { id: 2, name: 'banana', active: true, note: undefined },
  ];

  it('ordena números asc y desc', () => {
    expect(sortRows(rows, 'id', 'asc').map((r) => r.id)).toEqual([2, 3, 10]);
    expect(sortRows(rows, 'id', 'desc').map((r) => r.id)).toEqual([10, 3, 2]);
  });

  it('ordena textos con sensibilidad base y numeric', () => {
    expect(sortRows(rows, 'name', 'asc').map((r) => r.name)).toEqual(['banana', 'manzana', 'naranja']);
  });

  it('null/undefined siempre al final en ambos sentidos', () => {
    expect(sortRows(rows, 'note', 'asc').map((r) => r.note)).toEqual(['x', null, undefined]);
    expect(sortRows(rows, 'note', 'desc').map((r) => r.note)).toEqual(['x', null, undefined]);
  });

  it('booleans: false antes que true en asc', () => {
    expect(sortRows(rows, 'active', 'asc').map((r) => r.active)).toEqual([false, true, true]);
  });

  it('no muta el arreglo original', () => {
    const original = [...rows];
    sortRows(rows, 'id', 'desc');
    expect(rows).toEqual(original);
  });
});

describe('moveColumn', () => {
  const cols = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];

  it('mueve la columna al destino', () => {
    expect(moveColumn(cols, 'a', 'c').map((c) => c.key)).toEqual(['b', 'c', 'a']);
    expect(moveColumn(cols, 'c', 'a').map((c) => c.key)).toEqual(['c', 'a', 'b']);
  });

  it('devuelve la misma referencia si es la misma columna o no existe', () => {
    expect(moveColumn(cols, 'a', 'a')).toBe(cols);
    expect(moveColumn(cols, 'a', 'zz')).toBe(cols);
  });

  it('no muta el arreglo original', () => {
    moveColumn(cols, 'a', 'b');
    expect(cols.map((c) => c.key)).toEqual(['a', 'b', 'c']);
  });
});
