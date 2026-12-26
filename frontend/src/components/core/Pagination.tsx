import { useEffect, useState } from 'react';
import type { ComponentRenderProps } from '../../types/sdui';
import { FeedbackButton } from './feedback';
import { useSdui } from './SduiContext';
import { clampPage, computeTotalPages, pageWindow, resultsRange, type PaginationState } from './pagination';

const controlBase =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40';
const idlePage =
  'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100';
const activePage = 'bg-blue-600 text-white shadow-sm dark:bg-blue-500';
const iconButton =
  'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200';
const selectClasses =
  'rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 outline-none transition disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

function readInt(value: unknown, fallback: number, min: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= min ? Math.trunc(n) : fallback;
}

export function Pagination({ node }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const { pagination, setPageState, executeAction } = useSdui();

  const targetId = typeof p.targetId === 'string' && p.targetId !== '' ? p.targetId : undefined;
  const bound = targetId ? pagination[targetId] : undefined;
  const [local, setLocal] = useState<PaginationState>(() => ({
    page: readInt(p.currentPage, 1, 1),
    pageSize: readInt(p.pageSize, 10, 1),
    totalItems: readInt(p.totalItems, 0, 0),
  }));
  const state = bound ?? local;

  const totalPagesFromItems = computeTotalPages(state.totalItems, state.pageSize);
  const propsTotalPages = readInt(p.totalPages, 0, 0);
  const totalPages = totalPagesFromItems > 0 ? totalPagesFromItems : propsTotalPages;
  const current = clampPage(state.page, totalPages);

  const isDisabled = Boolean(p.disabled);
  const showFirstLast = p.showFirstLast !== false;
  const showPreviousNext = p.showPreviousNext !== false;
  const showPageNumbers = p.showPageNumbers !== false;
  const showResultsInfo = p.showResultsInfo !== false;
  const options = Array.isArray(p.pageSizeOptions)
    ? p.pageSizeOptions.map((o) => Number(o)).filter((o) => Number.isInteger(o) && o >= 1)
    : [];
  const selectOptions = options.includes(state.pageSize)
    ? options
    : [...options, state.pageSize].sort((a, b) => a - b);

  const applyState = (patch: Partial<PaginationState>) => {
    if (targetId) setPageState(targetId, patch);
    else setLocal((prev) => ({ ...prev, ...patch }));
  };

  const notify = (page: number, pageSize: number) => {
    if (!node.action) return;
    void executeAction(node.action, { page, pageSize, targetId: targetId ?? '' });
  };

  const go = (page: number) => {
    if (isDisabled) return;
    const next = clampPage(page, totalPages);
    if (next === current) return;
    applyState({ page: next });
    notify(next, state.pageSize);
  };

  const changeSize = (pageSize: number) => {
    if (isDisabled || pageSize < 1) return;
    applyState({ pageSize, page: 1 });
    notify(1, pageSize);
  };

  // Si el total de páginas se reduce y la actual queda fuera de rango, se corrige.
  useEffect(() => {
    if (!targetId || !bound) return;
    const maxPage = Math.max(computeTotalPages(bound.totalItems, bound.pageSize), 1);
    if (bound.page > maxPage) setPageState(targetId, { page: maxPage });
  }, [targetId, bound, setPageState]);

  const entries = pageWindow(current, totalPages);
  const isFirst = current <= 1;
  const isLast = current >= Math.max(totalPages, 1);
  const hasPages = totalPages >= 1;

  const navButton = (label: string, icon: string, disabled: boolean, onClick: () => void) => (
    <FeedbackButton
      type="button"
      onClick={onClick}
      disabled={isDisabled || disabled}
      aria-label={label}
      title={label}
      className={`${controlBase} ${iconButton}`}
    >
      <i className={icon} aria-hidden="true" />
    </FeedbackButton>
  );

  return (
    <nav
      aria-label="Paginación"
      aria-disabled={isDisabled || undefined}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-1 pt-3 dark:border-slate-800"
    >
      {showResultsInfo ? (
        <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
          {resultsRange(current, state.pageSize, state.totalItems)}
        </p>
      ) : (
        <span />
      )}

      <div className="flex flex-wrap items-center justify-center gap-1">
        {showFirstLast ? navButton('Primera página', 'fa-solid fa-angles-left', isFirst || !hasPages, () => go(1)) : null}
        {showPreviousNext
          ? navButton('Página anterior', 'fa-solid fa-angle-left', isFirst || !hasPages, () => go(current - 1))
          : null}

        {showPageNumbers && hasPages ? (
          <ul className="hidden items-center gap-1 sm:flex" role="list">
            {entries.map((entry, index) =>
              entry === 'ellipsis' ? (
                <li key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-sm text-slate-400 dark:text-slate-500">
                  …
                </li>
              ) : (
                <li key={entry}>
                  <FeedbackButton
                    type="button"
                    onClick={() => go(entry)}
                    disabled={isDisabled}
                    aria-label={`Página ${entry}`}
                    aria-current={entry === current ? 'page' : undefined}
                    className={`${controlBase} tabular-nums ${entry === current ? activePage : idlePage}`}
                  >
                    {entry}
                  </FeedbackButton>
                </li>
              ),
            )}
          </ul>
        ) : null}

        {showPageNumbers && hasPages ? (
          <span className="text-sm tabular-nums text-slate-500 dark:text-slate-400 sm:hidden">
            Página {current} de {totalPages}
          </span>
        ) : null}

        {showPreviousNext
          ? navButton('Página siguiente', 'fa-solid fa-angle-right', isLast || !hasPages, () => go(current + 1))
          : null}
        {showFirstLast
          ? navButton('Última página', 'fa-solid fa-angles-right', isLast || !hasPages, () => go(totalPages))
          : null}

        {options.length > 0 ? (
          <label className="ml-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="hidden md:inline">Por página</span>
            <select
              value={state.pageSize}
              disabled={isDisabled}
              onChange={(e) => changeSize(Number(e.target.value))}
              aria-label="Registros por página"
              className={selectClasses}
            >
              {selectOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </nav>
  );
}
