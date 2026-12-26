import { useEffect, useRef, useState, type ReactNode } from 'react';
import { http } from '../../api/http';
import type { ActionDefinition, ComponentRenderProps } from '../../types/sdui';
import { DropdownMenu, type DropdownMenuEntry } from './Dropdown';
import { formatDateTime } from './datetime';
import { FeedbackButton, feedbackMode } from './feedback';
import { iconClass } from './icons';
import { useSdui } from './SduiContext';
import { moveColumn, nextSort, sortRows, type SortState } from './tableOrder';

interface Column { key: string; label: string }
type RowAction = DropdownMenuEntry;

export function Table({ node }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const columns = Array.isArray(p.columns) ? (p.columns as Column[]) : [];
  const rowActions = Array.isArray(p.rowActions) ? (p.rowActions as RowAction[]) : [];
  const rowClick = p.rowClick && typeof p.rowClick === 'object' ? (p.rowClick as ActionDefinition) : null;
  const endpoint = node.dataSource?.endpoint;
  const dropdownMenu = Boolean(p.dropdownMenu);
  const filterable = Boolean(p.filterable);
  const sortable = Boolean(p.sortable);
  const columnReorder = Boolean(p.columnReorder);
  const { refreshKey, executeAction, pagination, setPageState } = useSdui();
  const tableId = node.id;
  const pageState = pagination[tableId];
  const paginated = pageState !== undefined;
  const page = pageState?.page ?? 1;
  const pageSize = pageState?.pageSize ?? 10;
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortState | null>(null);
  const [orderedColumns, setOrderedColumns] = useState<Column[]>(columns);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const sourceColumnsRef = useRef<Column[] | null>(null);

  useEffect(() => {
    const prev = sourceColumnsRef.current;
    sourceColumnsRef.current = columns;
    if (prev === null) return;
    const sameJson =
      prev.length === columns.length &&
      prev.every((c, i) => c.key === columns[i]?.key && c.label === columns[i]?.label);
    if (!sameJson) {
      setOrderedColumns(columns);
      setSort(null);
    }
  }, [columns]);

  useEffect(() => {
    if (!endpoint) return;
    setLoading(true);
    setError(null);
    const url = endpoint.replace('/api/v1', '');
    const request = paginated ? http.get(url, { params: { page: page - 1, size: pageSize } }) : http.get(url);
    request
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data)) {
          setRows(data);
          if (paginated) setPageState(tableId, { totalItems: data.length });
        } else if (paginated && data !== null && typeof data === 'object') {
          setRows(Array.isArray(data.items) ? data.items : []);
          setPageState(tableId, { totalItems: Number(data.totalItems) || 0 });
        } else {
          setRows([]);
        }
      })
      .catch(() => setError('No se pudo cargar la información.'))
      .finally(() => setLoading(false));
  }, [endpoint, refreshKey, paginated, page, pageSize, tableId, setPageState]);

  const needle = query.trim().toLowerCase();
  const filteredRows = needle
    ? rows.filter((row) => Object.values(row).some((v) => stringifyValue(v).toLowerCase().includes(needle)))
    : rows;
  const visibleRows = sortable && sort ? sortRows(filteredRows, sort.key, sort.dir) : filteredRows;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          {p.title ? <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{String(p.title)}</h3> : null}
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {loading
              ? 'Cargando datos…'
              : needle
                ? `${visibleRows.length} de ${rows.length} registro(s)`
                : `${rows.length} registro(s)`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {filterable ? (
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar…"
                aria-label="Filtrar registros"
                className="w-56 rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar filtro"
                  title="Limpiar filtro"
                  className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                >
                  <i className="fa-solid fa-circle-xmark text-sm" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <i className="fa-solid fa-table" aria-hidden="true" />
          </div>
        </div>
      </div>
      {error ? <p className="px-5 py-4 text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-900">
            <tr>
              {orderedColumns.map((c) => {
                const sortActive = sortable && sort?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={sortActive ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    draggable={columnReorder}
                    onDragStart={columnReorder ? (e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', c.key);
                    } : undefined}
                    onDragOver={columnReorder ? (e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      setDragOverKey(c.key);
                    } : undefined}
                    onDragLeave={columnReorder ? (e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOverKey(null);
                    } : undefined}
                    onDrop={columnReorder ? (e) => {
                      e.preventDefault();
                      const from = e.dataTransfer.getData('text/plain');
                      if (from) setOrderedColumns((cols) => moveColumn(cols, from, c.key));
                      setDragOverKey(null);
                    } : undefined}
                    onDragEnd={columnReorder ? () => setDragOverKey(null) : undefined}
                    className={[
                      'px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400',
                      columnReorder ? 'cursor-grab select-none active:cursor-grabbing' : '',
                      columnReorder && dragOverKey === c.key ? 'bg-blue-50 dark:bg-blue-500/10' : '',
                    ].join(' ')}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => setSort((s) => nextSort(s, c.key))}
                        title={`Ordenar por ${c.label}`}
                        className="group inline-flex items-center gap-1.5 uppercase tracking-wide transition hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        {c.label}
                        <i
                          className={`fa-solid ${sortActive ? (sort.dir === 'asc' ? 'fa-sort-up' : 'fa-sort-down') : 'fa-sort'} text-[10px] ${sortActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-300 group-hover:text-slate-400 dark:text-slate-600 dark:group-hover:text-slate-500'}`}
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                );
              })}
              {rowActions.length > 0 ? <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Acciones</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-transparent">
            {visibleRows.length === 0 && !loading ? (
              <tr>
                <td colSpan={Math.max(columns.length + (rowActions.length ? 1 : 0), 1)} className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <i className="fa-regular fa-folder-open text-xl text-slate-300 dark:text-slate-600" aria-hidden="true" />
                    <span>{needle ? 'Sin resultados para el filtro' : 'Sin registros'}</span>
                  </div>
                </td>
              </tr>
            ) : visibleRows.map((row, idx) => (
              <tr
                key={idx}
                onClick={rowClick ? () => { void executeAction(rowClick, row).catch(() => undefined) } : undefined}
                className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${rowClick ? 'cursor-pointer' : ''}`}
              >
                {orderedColumns.map((c) => <td key={c.key} className="whitespace-nowrap px-5 py-3.5 text-sm text-slate-700 dark:text-slate-300">{formatValue(row[c.key])}</td>)}
                {rowActions.length > 0 ? (
                  <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                    {dropdownMenu ? (
                      <DropdownMenu items={rowActions} payload={row} />
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        {rowActions.map((ra, i) =>
                          'action' in ra ? (
                            <FeedbackButton
                              key={i}
                              type="button"
                              mode={feedbackMode(ra.feedback)}
                              onClick={() => { void executeAction(ra.action, row).catch(() => undefined) }}
                              className={actionClass(ra.variant)}
                              title={ra.label}
                            >
                              {ra.icon ? <i className={iconClass(ra.icon)} aria-hidden="true" /> : null}
                              <span>{ra.label}</span>
                            </FeedbackButton>
                          ) : null,
                        )}
                      </div>
                    )}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function actionClass(variant?: string): string {
  const base = 'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition';
  if (variant === 'danger') return `${base} bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20`;
  return `${base} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`;
}

function stringifyValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  const date = formatDateTime(value);
  if (date !== null) return date;
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function formatValue(value: unknown): ReactNode {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') {
    return value ? (
      <span title="Sí" className="inline-flex items-center">
        <i className="fa-solid fa-circle-check text-emerald-500" aria-hidden="true" />
        <span className="sr-only">Sí</span>
      </span>
    ) : (
      <span title="No" className="inline-flex items-center">
        <i className="fa-solid fa-circle-xmark text-rose-500" aria-hidden="true" />
        <span className="sr-only">No</span>
      </span>
    );
  }
  const text = stringifyValue(value);
  if (text.length > 80) {
    return <span title={text}>{text.slice(0, 80)}…</span>;
  }
  return text;
}
