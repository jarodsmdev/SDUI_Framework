import { describe, expect, it } from 'vitest';
import { clampPage, computeTotalPages, pageWindow, resultsRange } from '../pagination';

describe('computeTotalPages', () => {
  it('calcula con Math.ceil', () => {
    expect(computeTotalPages(195, 10)).toBe(20);
    expect(computeTotalPages(20, 10)).toBe(2);
    expect(computeTotalPages(1, 10)).toBe(1);
  });

  it('sin registros o tamaño inválido devuelve 0', () => {
    expect(computeTotalPages(0, 10)).toBe(0);
    expect(computeTotalPages(-5, 10)).toBe(0);
    expect(computeTotalPages(10, 0)).toBe(0);
  });
});

describe('clampPage', () => {
  it('acota entre 1 y totalPages', () => {
    expect(clampPage(0, 20)).toBe(1);
    expect(clampPage(25, 20)).toBe(20);
    expect(clampPage(11, 20)).toBe(11);
  });

  it('con 0 páginas usa como máximo 1', () => {
    expect(clampPage(5, 0)).toBe(1);
    expect(clampPage(0, 0)).toBe(1);
  });
});

describe('pageWindow', () => {
  it('20 páginas, actual 11 → 1 ... 10 11 12 ... 20', () => {
    expect(pageWindow(11, 20)).toEqual([1, 'ellipsis', 10, 11, 12, 'ellipsis', 20]);
  });

  it('20 páginas, actual 1 → 1 2 ... 20', () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, 'ellipsis', 20]);
  });

  it('20 páginas, actual 20 → 1 ... 19 20', () => {
    expect(pageWindow(20, 20)).toEqual([1, 'ellipsis', 19, 20]);
  });

  it('5 páginas, actual 3 → todas sin ellipsis', () => {
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('2 páginas, actual 1 → 1 2', () => {
    expect(pageWindow(1, 2)).toEqual([1, 2]);
  });

  it('1 página → [1]', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
  });

  it('0 páginas → sin entradas', () => {
    expect(pageWindow(1, 0)).toEqual([]);
    expect(pageWindow(5, 0)).toEqual([]);
  });

  it('hueco de una sola página se muestra como número, no como ellipsis', () => {
    expect(pageWindow(3, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('acota la actual fuera de rango y no emite páginas inexistentes ni duplicadas', () => {
    const entries = pageWindow(99, 5);
    expect(entries).toEqual([1, 'ellipsis', 4, 5]);
    const numbers = entries.filter((e): e is number => typeof e === 'number');
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(5);
  });
});

describe('resultsRange', () => {
  it('rango completo', () => {
    expect(resultsRange(3, 10, 195)).toBe('Mostrando 21-30 de 195 resultados');
  });

  it('última página parcial', () => {
    expect(resultsRange(20, 10, 195)).toBe('Mostrando 191-195 de 195 resultados');
  });

  it('sin registros', () => {
    expect(resultsRange(1, 10, 0)).toBe('Mostrando 0 de 0 resultados');
  });

  it('acota la página actual al rango válido', () => {
    expect(resultsRange(99, 10, 15)).toBe('Mostrando 11-15 de 15 resultados');
  });
});
