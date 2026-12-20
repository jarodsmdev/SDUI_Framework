import type { ComponentRenderProps } from '../../types/sdui';

export function Page({ node, renderChild }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const title = typeof p.title === 'string' ? p.title : undefined;
  const description = typeof p.description === 'string' ? p.description : undefined;
  const children = node.children ?? [];

  return (
    <div className="space-y-6">
      {title || description ? (
        <div className="space-y-1">
          {title ? <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{title}</h2> : null}
          {description ? <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
        </div>
      ) : null}
      <div className="space-y-6">
        {children.map((child) => (
          <div key={child.id}>{renderChild(child)}</div>
        ))}
      </div>
    </div>
  );
}
