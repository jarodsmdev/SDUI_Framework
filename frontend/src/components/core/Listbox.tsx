import { useEffect, useState } from 'react';
import { http } from '../../api/http';
import type { ComponentRenderProps } from '../../types/sdui';
import { useFormContext } from './FormContext';
import { fieldLabel } from './styles';

interface Option { label: string; value: string }
interface DataSourceConfig { endpoint: string; labelField?: string; valueField: string; labelTemplate?: string }

function formatLabel(template: string, row: Record<string, unknown>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(row[key] ?? ''));
}

function positiveInt(raw: unknown): number | undefined {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : undefined;
}

export function Listbox({ node }: ComponentRenderProps) {
  const form = useFormContext();
  const p = node.properties ?? {};
  const name = String(p.name ?? node.id);
  const label = String(p.label ?? name);
  const required = Boolean(p.required);
  const disabled = Boolean(p.disabled);
  const searchable = Boolean(p.searchable);
  const clearable = p.clearable !== false;
  const max = positiveInt(p.max);
  const min = positiveInt(p.min);
  const searchPlaceholder = String(p.placeholder ?? 'Buscar opciones…');
  const emptyMessage = String(p.emptyMessage ?? 'No hay opciones disponibles.');
  const helpText = typeof p.helpText === 'string' ? p.helpText : undefined;

  const staticOptions = Array.isArray(p.options) ? (p.options as Option[]) : [];
  const ds = p.dataSource && typeof p.dataSource === 'object' ? (p.dataSource as DataSourceConfig) : null;
  const [remoteOptions, setRemoteOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const [remoteError, setRemoteError] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!ds?.endpoint) return;
    let active = true;
    setLoading(true);
    setRemoteError(false);
    http.get(ds.endpoint.replace('/api/v1', ''))
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res.data) ? res.data : [];
        setRemoteOptions(rows.map((row: Record<string, unknown>) => ({
          value: String(row[ds.valueField] ?? ''),
          label: ds.labelTemplate
            ? formatLabel(ds.labelTemplate, row)
            : String(row[ds.labelField ?? ds.valueField] ?? ''),
        })));
      })
      .catch(() => {
        if (!active) return;
        setRemoteOptions([]);
        setRemoteError(true);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ds?.endpoint, ds?.labelField, ds?.valueField, ds?.labelTemplate]);

  const options = ds?.endpoint ? remoteOptions : staticOptions;
  const raw = form?.values[name];
  const selected = Array.isArray(raw) ? (raw as string[]) : [];
  const error = form?.errors[name];
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? options.filter((opt) => opt.label.toLowerCase().includes(needle))
    : options;
  const maxReached = max !== undefined && selected.length >= max;

  const toggle = (value: string) => {
    if (disabled || loading || remoteError) return;
    if (selected.includes(value)) {
      form?.setValue(name, selected.filter((v) => v !== value));
    } else {
      if (maxReached) return;
      form?.setValue(name, [...selected, value]);
    }
    form?.clearError(name);
  };

  const clear = () => {
    form?.setValue(name, []);
    form?.clearError(name);
  };

  const listId = `${name}-listbox`;
  const listboxState = error
    ? 'border-rose-400 dark:border-rose-700'
    : 'border-slate-300 dark:border-slate-700';

  return (
    <div className="block">
      <span className={fieldLabel} id={`${listId}-label`}>
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
        {max !== undefined ? <span className="ml-1 font-normal text-slate-400 dark:text-slate-500">(máx. {max})</span> : null}
      </span>

      <div className={`overflow-hidden rounded-xl border bg-white shadow-sm dark:bg-slate-900 ${listboxState}`}>
        {searchable ? (
          <div className="relative border-b border-slate-200 dark:border-slate-800">
            <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              disabled={disabled || loading}
              aria-label={searchPlaceholder}
              className="block w-full bg-transparent py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        ) : null}

        {loading ? (
          <p className="px-3.5 py-3 text-sm text-slate-500 dark:text-slate-400">
            <i className="fa-solid fa-circle-notch fa-spin mr-2" aria-hidden="true" />
            Cargando opciones…
          </p>
        ) : remoteError ? (
          <p className="px-3.5 py-3 text-sm text-rose-600 dark:text-rose-400">
            <i className="fa-solid fa-circle-exclamation mr-2" aria-hidden="true" />
            No se pudieron cargar las opciones.
          </p>
        ) : filtered.length === 0 ? (
          <p className="px-3.5 py-3 text-sm text-slate-500 dark:text-slate-400">{emptyMessage}</p>
        ) : (
          <div role="listbox" aria-labelledby={`${listId}-label`} aria-multiselectable="true" className="max-h-56 overflow-y-auto py-1">
            {filtered.map((opt) => {
              const isSelected = selected.includes(opt.value);
              const blocked = !isSelected && maxReached;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={blocked || undefined}
                  title={blocked ? 'Máximo de opciones seleccionadas alcanzado' : undefined}
                  disabled={disabled}
                  onClick={() => toggle(opt.value)}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm transition ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                      : blocked
                        ? 'cursor-not-allowed text-slate-400 opacity-60 dark:text-slate-500'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${isSelected ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-400 dark:bg-blue-400' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'}`}>
                    {isSelected ? <i className="fa-solid fa-check text-[10px]" aria-hidden="true" /> : null}
                  </span>
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {loading
            ? 'Cargando…'
            : `${selected.length} de ${options.length} seleccionados${max !== undefined ? ` · máx. ${max}` : ''}`}
          {min !== undefined ? ` · mín. ${min}` : ''}
        </span>
        {clearable && selected.length > 0 && !disabled ? (
          <button
            type="button"
            onClick={clear}
            className="font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Limpiar
          </button>
        ) : null}
      </div>

      {helpText && !error ? <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{helpText}</p> : null}
      {error ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          <i className="fa-solid fa-circle-xmark" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
