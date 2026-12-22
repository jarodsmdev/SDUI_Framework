import { useEffect } from 'react';
import type { ComponentRenderProps } from '../../types/sdui';
import { FeedbackButton, feedbackMode } from './feedback';
import { iconClass } from './icons';
import { useSdui } from './SduiContext';
import { closeIconButton, modalHeader, modalShell } from './styles';

export function Modal({ node, renderChild, onAction }: ComponentRenderProps) {
  const { isModalOpen, executeAction, activeRow } = useSdui();
  const p = node.properties ?? {};
  const open = isModalOpen(node.id);
  const mode = feedbackMode(p.feedback);
  const isEdit = activeRow?.id !== undefined && activeRow?.id !== null;
  const title = String((isEdit && p.editTitle) ? p.editTitle : (p.title ?? ''));
  const description = typeof p.description === 'string' ? p.description : undefined;
  const icon = iconClass(p.icon) ?? (isEdit ? 'fa-solid fa-pen-to-square' : undefined);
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
      <div className={`${modalShell} max-w-3xl`}>
        <div className={modalHeader}>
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
