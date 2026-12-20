import { useEffect } from 'react';
import type { ComponentRenderProps } from '../../types/sdui';
import { useSdui } from './SduiContext';

export function Modal({ node, renderChild, onAction }: ComponentRenderProps) {
  const { isModalOpen, executeAction, activeRow } = useSdui();
  const p = node.properties ?? {};
  const open = isModalOpen(node.id);
  const isEdit = activeRow?.id !== undefined && activeRow?.id !== null;
  const title = String((isEdit && p.editTitle) ? p.editTitle : (p.title ?? ''));
  const description = typeof p.description === 'string' ? p.description : undefined;
  const icon = typeof p.icon === 'string' ? p.icon : (isEdit ? 'fa-solid fa-pen-to-square' : undefined);
  const closeAction = node.action?.type === 'CLOSE_MODAL' ? node.action : { type: 'CLOSE_MODAL' as const, targetId: node.id };
  const dispatch = onAction ?? executeAction;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void dispatch(closeAction);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dispatch, closeAction.targetId]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="flex items-start gap-3">
            {icon ? (
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <i className={`${icon} text-sm`} aria-hidden="true" />
              </div>
            ) : null}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
              {description ? <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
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
        <div className="max-h-[calc(100vh-10rem)] overflow-y-auto px-6 py-6">
          <div className="space-y-5">
            {(node.children ?? []).map((child) => (
              <div key={child.id}>{renderChild(child)}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
