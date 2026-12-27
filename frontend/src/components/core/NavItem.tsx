import type { ComponentRenderProps } from '../../types/sdui';
import { useSdui } from './SduiContext';
import { FeedbackButton } from './feedback';
import { iconClass } from './icons';

export function NavItem({ node, onAction }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const { viewId, sidebarCollapsed } = useSdui();

  const label = typeof p.label === 'string' ? p.label : node.id;
  const icon = iconClass(p.icon) ?? '';
  const targetViewId = typeof p.targetViewId === 'string' ? p.targetViewId : '';
  const active = targetViewId !== '' && targetViewId === viewId;

  return (
    <FeedbackButton
      type="button"
      onClick={() => {
        if (targetViewId) void onAction?.({ type: 'NAVIGATE', targetViewId });
      }}
      title={sidebarCollapsed ? label : undefined}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'} ${sidebarCollapsed ? 'justify-center' : ''}`}
    >
      <i className={`${icon} w-4 shrink-0 text-center ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} aria-hidden="true" />
      {!sidebarCollapsed && <span className="truncate">{label}</span>}
    </FeedbackButton>
  );
}
