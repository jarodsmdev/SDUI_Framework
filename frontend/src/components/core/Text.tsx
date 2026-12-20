import type { ComponentRenderProps } from '../../types/sdui';

export function Text({ node }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const text = String(p.text ?? p.content ?? '');
  const variant = String(p.variant ?? 'body');
  const className =
    variant === 'title'
      ? 'text-xl font-semibold text-slate-900 dark:text-slate-100'
      : variant === 'subtitle'
        ? 'text-sm text-slate-500 dark:text-slate-400'
        : 'text-sm text-slate-700 dark:text-slate-300';
  const Tag = variant === 'title' ? 'h3' : 'p';
  return <Tag className={className}>{text}</Tag>;
}
