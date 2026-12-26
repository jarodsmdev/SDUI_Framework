import type { UiNode } from '../../types/sdui';

export type PageEntry = number | 'ellipsis';

export interface PaginationState {
  page: number;
  pageSize: number;
  totalItems: number;
}

export function computeTotalPages(totalItems: number, pageSize: number): number {
  if (!Number.isFinite(totalItems) || !Number.isFinite(pageSize) || pageSize < 1 || totalItems <= 0) return 0;
  return Math.ceil(totalItems / pageSize);
}

export function clampPage(page: number, totalPages: number): number {
  const max = Math.max(totalPages, 1);
  if (!Number.isFinite(page)) return 1;
  return Math.min(Math.max(Math.trunc(page), 1), max);
}

/**
 * Páginas a mostrar: primera, anterior, actual, siguiente y última.
 * Un hueco de 1 página se muestra como número; huecos mayores usan 'ellipsis'.
 */
export function pageWindow(current: number, totalPages: number): PageEntry[] {
  if (totalPages < 1) return [];
  const currentClamped = clampPage(current, totalPages);
  const candidates = [...new Set([1, currentClamped - 1, currentClamped, currentClamped + 1, totalPages])]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
  const entries: PageEntry[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const prev = i > 0 ? candidates[i - 1] : undefined;
    if (prev !== undefined) {
      const gap = candidates[i] - prev;
      if (gap === 2) entries.push(prev + 1);
      else if (gap > 2) entries.push('ellipsis');
    }
    entries.push(candidates[i]);
  }
  return entries;
}

export function resultsRange(page: number, pageSize: number, totalItems: number): string {
  if (totalItems <= 0 || pageSize < 1) return 'Mostrando 0 de 0 resultados';
  const safePage = clampPage(page, computeTotalPages(totalItems, pageSize));
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);
  return `Mostrando ${start}-${end} de ${totalItems} resultados`;
}

/** Estado inicial por vista: recorre el árbol y siembra el estado de cada PAGINATION con targetId. */
export function initialPaginationState(layout: UiNode): Record<string, PaginationState> {
  const out: Record<string, PaginationState> = {};
  const stack: UiNode[] = [layout];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (node.type === 'PAGINATION') {
      const props = node.properties ?? {};
      const targetId = props.targetId;
      if (typeof targetId === 'string' && targetId !== '') {
        const page = Number(props.currentPage ?? 1);
        const pageSize = Number(props.pageSize ?? 10);
        const totalItems = Number(props.totalItems ?? 0);
        out[targetId] = {
          page: Number.isFinite(page) && page >= 1 ? Math.trunc(page) : 1,
          pageSize: Number.isFinite(pageSize) && pageSize >= 1 ? Math.trunc(pageSize) : 10,
          totalItems: Number.isFinite(totalItems) && totalItems >= 0 ? Math.trunc(totalItems) : 0,
        };
      }
    }
    if (node.children) stack.push(...node.children);
  }
  return out;
}
