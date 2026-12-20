import { useEffect, useState } from 'react';
import { http } from '../../api/http';
import type { ComponentRenderProps } from '../../types/sdui';
import { useFormContext } from './FormContext';

interface Option { label: string; value: string }
interface DataSourceConfig { endpoint: string; labelField?: string; valueField: string; labelTemplate?: string }

function formatLabel(template: string, row: Record<string, unknown>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(row[key] ?? ''));
}

export function Select({ node }: ComponentRenderProps) {
  const form = useFormContext();
  const p = node.properties ?? {};
  const name = String(p.name ?? node.id);
  const label = String(p.label ?? name);
  const multiple = Boolean(p.multiple);
  const staticOptions = Array.isArray(p.options) ? (p.options as Option[]) : [];
  const ds = (p.dataSource && typeof p.dataSource === 'object') ? (p.dataSource as DataSourceConfig) : null;
  const [remoteOptions, setRemoteOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ds?.endpoint) return;
    let active = true;
    setLoading(true);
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
      .catch(() => { if (active) setRemoteOptions([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ds?.endpoint, ds?.labelField, ds?.valueField, ds?.labelTemplate]);

  const options = ds?.endpoint ? remoteOptions : staticOptions;
  const raw = form?.values[name];
  const value = typeof raw === 'string' ? raw : '';
  const selected = Array.isArray(raw) ? (raw as string[]) : [];
  const required = Boolean(p.required);

  if (multiple) {
    return (
      <label className="block md:col-span-2">
        <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
          {required ? <span className="ml-1 text-rose-500">*</span> : null}
        </span>
        <select
          multiple
          name={name}
          required={required}
          value={selected}
          onChange={(e) => {
            const values = Array.from(e.target.selectedOptions).map((o) => o.value);
            form?.setValue(name, values);
          }}
          disabled={loading}
          className="block min-h-32 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition hover:border-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/10"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {loading ? 'Cargando opciones…' : 'Mantén presionada la tecla Ctrl (o Cmd) para seleccionar varios productos.'}
        </p>
      </label>
    );
  }

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </span>
      <div className="relative">
        <select
          name={name}
          required={required}
          value={value}
          onChange={(e) => form?.setValue(name, e.target.value)}
          disabled={loading}
          className="block w-full appearance-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 shadow-sm outline-none transition hover:border-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/10"
        >
          <option value="">{loading ? 'Cargando opciones…' : 'Seleccione una opción'}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <i className={`fa-solid ${loading ? 'fa-circle-notch fa-spin' : 'fa-chevron-down'} pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400`} aria-hidden="true" />
      </div>
    </label>
  );
}
