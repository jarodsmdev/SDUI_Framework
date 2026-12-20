import { useEffect, useMemo, useState } from 'react';
import type { ActionDefinition, ComponentRenderProps } from '../../types/sdui';
import { FormContext, type FormValue, type FormValues } from './FormContext';
import { initialValues } from './Form';
import { useSdui } from './SduiContext';

export function ConfirmModal({ node, renderChild, onAction }: ComponentRenderProps) {
  const { isModalOpen, executeAction } = useSdui();
  const p = node.properties ?? {};
  const open = isModalOpen(node.id);
  const children = useMemo(() => node.children ?? [], [node.children]);
  const [values, setValues] = useState<FormValues>(() => initialValues(children));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const title = String(p.title ?? 'Confirmar');
  const description = typeof p.description === 'string' ? p.description : undefined;
  const icon = typeof p.icon === 'string' ? p.icon : 'fa-solid fa-triangle-exclamation';
  const confirmLabel = String(p.confirmLabel ?? 'Confirmar');
  const cancelLabel = String(p.cancelLabel ?? 'Cancelar');
  const variant = String(p.variant ?? 'danger');
  const danger = variant === 'danger';
  const closeAction: ActionDefinition = { type: 'CLOSE_MODAL', targetId: node.id };
  const dispatch = onAction ?? executeAction;

  useEffect(() => {
    if (!open) return;
    setValues(initialValues(children));
    setError(null);
    setBusy(false);
  }, [open, children]);

  if (!open) return null;

  const setValue = (name: string, value: FormValue) => setValues((v) => ({ ...v, [name]: value }));

  const onConfirm = async () => {
    const action = node.action;
    if (!action) return;
    setBusy(true);
    setError(null);
    try {
      await dispatch(action);
      await dispatch(closeAction);
    } catch {
      setError('No se pudo completar la acción. Intenta nuevamente.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400' : 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'}`}>
              <i className={`${icon} text-sm`} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void dispatch(closeAction)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Cerrar"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        <FormContext.Provider value={{ values, setValue, errors: {}, setError: () => {}, clearError: () => {} }}>
          <div className="max-h-[calc(100vh-14rem)] overflow-y-auto px-6 py-5">
            {description ? <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
            {children.length > 0 ? (
              <div className="space-y-4">
                {children.map((child) => (
                  <div key={child.id}>{renderChild(child)}</div>
                ))}
              </div>
            ) : null}
            {error ? (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => void dispatch(closeAction)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {cancelLabel}
            </button>
            {node.action ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onConfirm()}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900 ${danger ? 'bg-rose-600 shadow-rose-600/20 hover:bg-rose-700 focus-visible:ring-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400' : 'bg-blue-600 shadow-blue-600/20 hover:bg-blue-700 focus-visible:ring-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400'}`}
              >
                <i className={`fa-solid ${busy ? 'fa-circle-notch fa-spin' : danger ? 'fa-trash' : 'fa-check'}`} aria-hidden="true" />
                <span>{busy ? 'Procesando…' : confirmLabel}</span>
              </button>
            ) : null}
          </div>
        </FormContext.Provider>
      </div>
    </div>
  );
}
