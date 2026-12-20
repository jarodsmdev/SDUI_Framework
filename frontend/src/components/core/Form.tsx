import { useEffect, useMemo, useState } from 'react';
import type { ComponentRenderProps, UiNode } from '../../types/sdui';
import { http } from '../../api/http';
import { FormContext, type FormValue, type FormValues } from './FormContext';
import { useSdui } from './SduiContext';
import { validateTextareaValue, reformatJson } from './Textarea';
import { defaultApiSuccessMessage, serverErrorMessage } from '../../actions/messages';

export function initialValues(nodes: UiNode[] = []): FormValues {
  const values: FormValues = {};
  for (const node of nodes) {
    const name = String(node.properties?.name ?? node.id);
    if (node.type === 'CHECKBOX') values[name] = Boolean(node.properties?.defaultValue ?? false);
    else if (node.type === 'INPUT') values[name] = String(node.properties?.defaultValue ?? '');
    else if (node.type === 'TEXTAREA') values[name] = String(node.properties?.defaultValue ?? '');
    else if (node.type === 'SELECT') values[name] = node.properties?.multiple ? [] : String(node.properties?.defaultValue ?? '');
    if (node.children) Object.assign(values, initialValues(node.children));
  }
  return values;
}

function flatten(nodes: UiNode[] = []): UiNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children ?? [])]);
}

export function Form({ node, renderChild }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const children = useMemo(() => node.children ?? [], [node.children]);
  const [values, setValues] = useState<FormValues>(() => initialValues(children));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState<'save' | 'apply' | null>(null);
  const { executeAction, activeRow, showToast } = useSdui();

  useEffect(() => {
    const base = initialValues(children);
    if (activeRow) {
      for (const key of Object.keys(base)) {
        if (key in activeRow) {
          const v = activeRow[key];
          if (Array.isArray(v)) base[key] = v.map((x) => String(x));
          else if (typeof v === 'boolean') base[key] = v;
          else if (v === null || v === undefined) base[key] = base[key];
          else base[key] = String(v);
        }
      }
    }
    for (const child of flatten(children)) {
      if (child.type !== 'TEXTAREA') continue;
      const props = child.properties ?? {};
      const toggleName = props.formatToggle;
      if (typeof toggleName !== 'string') continue;
      const fieldName = String(props.name ?? child.id);
      const raw = base[fieldName];
      if (typeof raw !== 'string' || !raw.trim()) continue;
      const next = reformatJson(raw, Boolean(base[toggleName]));
      if (next !== null) base[fieldName] = next;
    }
    setValues(base);
    setErrors({});
    setStatus(null);
  }, [activeRow, children]);

  const setValue = (name: string, value: FormValue) => setValues((v) => ({ ...v, [name]: value }));
  const setError = (name: string, message: string) => setErrors((e) => ({ ...e, [name]: message }));
  const clearError = (name: string) =>
    setErrors((e) => {
      if (!(name in e)) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });

  const validateFields = (): Record<string, string> => {
    const next: Record<string, string> = {};
    for (const child of flatten(children)) {
      const name = String(child.properties?.name ?? child.id);
      const props = child.properties ?? {};
      const raw = values[name];
      const empty = raw === undefined || raw === null || raw === '' || (Array.isArray(raw) && raw.length === 0);
      if (Boolean(props.required) && empty) {
        next[name] = 'Este campo es obligatorio.';
        continue;
      }
      if (child.type === 'TEXTAREA' && typeof raw === 'string' && !empty) {
        const message = validateTextareaValue(raw, props);
        if (message) next[name] = message;
      }
    }
    return next;
  };

  const runSubmit = async (mode: 'save' | 'apply') => {
    setStatus(null);
    const action = node.action;
    if (!action || action.type !== 'API' || !action.endpoint) {
      setStatus({ type: 'error', text: 'La acción del formulario no está configurada.' });
      return;
    }
    const fieldErrors = validateFields();
    const merged = { ...errors, ...fieldErrors };
    if (Object.keys(merged).length > 0) {
      setErrors(merged);
      setStatus({ type: 'error', text: 'Corrige los campos marcados antes de guardar.' });
      return;
    }
    setErrors({});

    setSubmitting(mode);
    try {
      const payload: Record<string, unknown> = { ...values };
      for (const child of flatten(children)) {
        const name = String(child.properties?.name ?? child.id);
        const raw = values[name];
        if (child.type === 'INPUT') {
          const inputType = String(child.properties?.inputType ?? '').toUpperCase();
          if (inputType === 'NUMBER' && raw !== '' && raw !== undefined) payload[name] = Number(raw);
          if (inputType === 'DATETIME') {
            const text = String(raw ?? '');
            if (text) payload[name] = text.length === 16 ? `${text}:00` : text;
          }
        }
        if (child.type === 'SELECT') {
          const multiple = Boolean(child.properties?.multiple);
          if (multiple) {
            const arr = Array.isArray(raw) ? raw : [];
            payload[name] = arr.map((v) => (String(v) !== '' && !Number.isNaN(Number(v)) ? Number(v) : v));
          } else if (raw !== '' && raw !== undefined && !Number.isNaN(Number(raw as string))) {
            const asNum = Number(raw);
            payload[name] = Number.isInteger(asNum) && String(asNum) === String(raw) ? asNum : raw;
          }
        }
      }

      const rowId = activeRow?.id;
      const isEdit = rowId !== undefined && rowId !== null;
      const hasTemplate = /\{\w+\}/.test(action.endpoint);
      const endpoint = hasTemplate
        ? action.endpoint.replace(/\{(\w+)\}/g, (_, key: string) => String(activeRow?.[key] ?? ''))
        : isEdit
          ? `${action.endpoint}/${rowId}`
          : action.endpoint;
      if (/\{\w+\}/.test(endpoint)) {
        setStatus({ type: 'error', text: 'Falta el identificador para completar la acción.' });
        return;
      }
      const method = !hasTemplate && isEdit ? 'PUT' : (action.method ?? 'POST');

      await http.request({ url: endpoint.replace('/api/v1', ''), method, data: payload });
      if (mode === 'apply') {
        const next: FormValues = { ...values };
        for (const child of flatten(children)) {
          if (child.type !== 'TEXTAREA') continue;
          const toggleName = child.properties?.formatToggle;
          if (typeof toggleName !== 'string') continue;
          const field = String(child.properties?.name ?? child.id);
          const raw = next[field];
          if (typeof raw === 'string' && raw.trim()) {
            const prettyJson = reformatJson(raw, true);
            if (prettyJson !== null) next[field] = prettyJson;
          }
          next[toggleName] = true;
        }
        setValues(next);
        showToast(action.successMessage ?? 'Guardado y formateado.');
        await executeAction({ type: 'REFRESH_DATA' });
      } else {
        setStatus({ type: 'success', text: 'Registro guardado correctamente.' });
        showToast(action.successMessage ?? defaultApiSuccessMessage(method));
        setValues(initialValues(children));
        await executeAction({ type: 'REFRESH_DATA' });
        await executeAction({ type: 'CLOSE_MODAL' });
      }
    } catch (err) {
      setStatus({ type: 'error', text: serverErrorMessage(err) });
    } finally {
      setSubmitting(null);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSubmit('save');
  };

  const title = typeof p.title === 'string' ? p.title : undefined;
  const description = typeof p.description === 'string' ? p.description : undefined;
  const applyLabel = typeof p.applyLabel === 'string' ? p.applyLabel : undefined;

  return (
    <FormContext.Provider value={{ values, setValue, errors, setError, clearError }}>
      <form className="space-y-6" onSubmit={onSubmit}>
        {title || description ? (
          <div className="space-y-1">
            {title ? <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">{title}</h2> : null}
            {description ? <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {children.map((child) => {
            const isSwitch = child.type === 'CHECKBOX' && String(child.properties?.variant ?? '') === 'switch';
            if (isSwitch) {
              return <div key={child.id} className="flex items-end">{renderChild(child)}</div>;
            }
            if (child.type === 'TABLE' || child.type === 'TEXT' || child.type === 'TEXTAREA' || child.type === 'DROPDOWN' || child.type === 'CHECKBOX') {
              return <div key={child.id} className="md:col-span-2">{renderChild(child)}</div>;
            }
            return <div key={child.id}>{renderChild(child)}</div>;
          })}
        </div>

        {status ? (
          <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${status.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300' : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300'}`}>
            <i className={`fa-solid ${status.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'} mt-0.5`} aria-hidden="true" />
            <span>{status.text}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <button type="button" onClick={() => void executeAction({ type: 'CLOSE_MODAL' })} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
            Cancelar
          </button>
          {applyLabel ? (
            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => void runSubmit('apply')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <i className={`fa-solid w-4 text-center ${submitting === 'apply' ? 'fa-circle-notch fa-spin' : 'fa-wand-magic-sparkles'}`} aria-hidden="true" />
              <LoadingLabel idle={applyLabel} active="Aplicando…" loading={submitting === 'apply'} />
            </button>
          ) : null}
          <button type="submit" disabled={submitting !== null} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-950">
            <i className={`fa-solid w-4 text-center ${submitting === 'save' ? 'fa-circle-notch fa-spin' : 'fa-floppy-disk'}`} aria-hidden="true" />
            <LoadingLabel idle={String(p.submitLabel ?? 'Guardar')} active="Guardando…" loading={submitting === 'save'} />
          </button>
        </div>
      </form>
    </FormContext.Provider>
  );
}

function LoadingLabel({ idle, active, loading }: { idle: string; active: string; loading: boolean }) {
  return (
    <span className="inline-grid">
      <span className={`col-start-1 row-start-1 ${loading ? 'invisible' : ''}`}>{idle}</span>
      <span className={`col-start-1 row-start-1 ${loading ? '' : 'invisible'}`}>{active}</span>
    </span>
  );
}
