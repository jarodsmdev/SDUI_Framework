export type SortDir = 'asc' | 'desc';

export interface SortState {
  key: string;
  dir: SortDir;
}

export function nextSort(current: SortState | null, key: string): SortState | null {
  if (!current || current.key !== key) return { key, dir: 'asc' };
  if (current.dir === 'asc') return { key, dir: 'desc' };
  return null;
}

function isNullish(value: unknown): boolean {
  return value === null || value === undefined;
}

function compareNonNull(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' });
}

export function sortRows<T extends Record<string, unknown>>(rows: T[], key: string, dir: SortDir): T[] {
  const factor = dir === 'asc' ? 1 : -1;
  return [...rows].sort((ra, rb) => {
    const a = ra[key];
    const b = rb[key];
    const aNull = isNullish(a);
    const bNull = isNullish(b);
    if (aNull && bNull) return 0;
    if (aNull) return 1;
    if (bNull) return -1;
    return factor * compareNonNull(a, b);
  });
}

export function moveColumn<T extends { key: string }>(columns: T[], fromKey: string, toKey: string): T[] {
  if (fromKey === toKey) return columns;
  const from = columns.findIndex((c) => c.key === fromKey);
  const to = columns.findIndex((c) => c.key === toKey);
  if (from < 0 || to < 0) return columns;
  const next = [...columns];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
