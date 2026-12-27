import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActionDefinition, ComponentRenderProps } from '../../types/sdui';
import { FeedbackButton, feedbackMode } from './feedback';
import { FormContext, type FormValue, type FormValues } from './FormContext';
import { initialValues } from './Form';
import { matchesRequiredText } from './confirmText';
import { iconClass } from './icons';
import { useSdui } from './SduiContext';
import { closeIconButton, fieldLabel, inputBorderError, inputBorderIdle, inputBorderSuccess, inputControl, modalHeader, modalShell, secondaryButton } from './styles';

export function ConfirmModal({ node, renderChild, onAction }: ComponentRenderProps) {
  const { isModalOpen, executeAction } = useSdui();
  const p = node.properties ?? {};
  const open = isModalOpen(node.id);
  const children = useMemo(() => node.children ?? [], [node.children]);
  const [values, setValues] = useState<FormValues>(() => initialValues(children));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const title = String(p.title ?? 'Confirmar');
  const description = typeof p.description === 'string' ? p.description : undefined;
  const icon = iconClass(p.icon) ?? 'fa-solid fa-triangle-exclamation';
  const confirmLabel = String(p.confirmLabel ?? 'Confirmar');
  const cancelLabel = String(p.cancelLabel ?? 'Cancelar');
  const variant = String(p.variant ?? 'danger');
  const danger = variant === 'danger';
  const mode = feedbackMode(p.feedback);
  const confirmationMode = String(p.confirmationMode ?? 'DEFAULT').toUpperCase();
  const requireText = confirmationMode === 'REQUIRE_TEXT';
  const requiredText = typeof p.requiredText === 'string' ? p.requiredText : '';
  const inputLabel = typeof p.inputLabel === 'string' ? p.inputLabel : `Escribe "${requiredText}" para confirmar`;
  const caseSensitive = Boolean(p.caseSensitive);
  const textMatches = !requireText || matchesRequiredText(confirmWord, requiredText, caseSensitive);
  const typed = confirmWord.trim();
  const confirmBorder = typed === '' ? inputBorderIdle : textMatches ? inputBorderSuccess : inputBorderError;
  const closeAction: ActionDefinition = { type: 'CLOSE_MODAL', targetId: node.id };
  const dispatch = onAction ?? executeAction;

  useEffect(() => {
    if (!open) return;
    setValues(initialValues(children));
    setError(null);
    setBusy(false);
    setConfirmWord('');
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
      <div className={`${modalShell} max-w-lg`}>
        <div className={modalHeader}>
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400' : 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'}`}>
              <i className={`${icon} text-sm`} aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
            </div>
          </div>
          <FeedbackButton
            type="button"
            mode={mode}
            onClick={() => void dispatch(closeAction)}
            className={closeIconButton}
            aria-label="Cerrar"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </FeedbackButton>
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

          {requireText ? (
            <div className="border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <label className="block">
                <span className={fieldLabel}>{inputLabel}</span>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={confirmWord}
                    onChange={(e) => setConfirmWord(e.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    className={`${inputControl} pr-10 ${confirmBorder}`}
                  />
                  {typed !== '' ? (
                    textMatches ? (
                      <i
                        className="fa-solid fa-circle-check absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <FeedbackButton
                        type="button"
                        mode="pulse"
                        onClick={() => {
                          setConfirmWord('');
                          inputRef.current?.focus();
                        }}
                        aria-label="Limpiar"
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 border-0 bg-transparent p-0 leading-none"
                      >
                        <i className="fa-solid fa-circle-xmark text-rose-500" aria-hidden="true" />
                      </FeedbackButton>
                    )
                  ) : null}
                </div>
                {typed !== '' && !textMatches ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
                    El texto no coincide.
                  </p>
                ) : null}
              </label>
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <FeedbackButton
              type="button"
              mode={mode}
              onClick={() => void dispatch(closeAction)}
              className={secondaryButton}
            >
              {cancelLabel}
            </FeedbackButton>
            {node.action ? (
              <FeedbackButton
                type="button"
                mode={mode}
                disabled={busy || !textMatches}
                onClick={() => void onConfirm()}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900 ${danger ? 'bg-rose-600 shadow-rose-600/20 hover:bg-rose-700 focus-visible:ring-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400' : 'bg-blue-600 shadow-blue-600/20 hover:bg-blue-700 focus-visible:ring-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400'}`}
              >
                <i className={`fa-solid ${busy ? 'fa-circle-notch fa-spin' : danger ? 'fa-trash' : 'fa-check'}`} aria-hidden="true" />
                <span>{busy ? 'Procesando…' : confirmLabel}</span>
              </FeedbackButton>
            ) : null}
          </div>
        </FormContext.Provider>
      </div>
    </div>
  );
}
