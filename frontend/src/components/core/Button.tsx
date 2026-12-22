import type { ComponentRenderProps } from '../../types/sdui';
import { FeedbackButton, feedbackMode } from './feedback';
import { iconClass } from './icons';

export function Button({ node, onAction }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const label = String(p.label ?? 'Botón');
  const variant = String(p.variant ?? 'primary');
  const icon = iconClass(p.icon);
  const htmlType = (String(p.htmlType ?? 'button') as 'button' | 'submit' | 'reset');
  const mode = feedbackMode(p.feedback);

  const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-950';
  const styles =
    variant === 'secondary'
      ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
      : variant === 'ghost'
        ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-300 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
        : 'bg-blue-600 text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 focus-visible:ring-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400 dark:shadow-blue-500/10';

  const handleClick = async () => {
    if (htmlType === 'submit') return;
    if (node.action && onAction) {
      await onAction(node.action);
    }
  };

  return (
    <FeedbackButton type={htmlType} mode={mode} className={`${base} ${styles}`} onClick={handleClick}>
      {icon ? <i className={`${icon} text-[13px]`} aria-hidden="true" /> : null}
      <span>{label}</span>
    </FeedbackButton>
  );
}
