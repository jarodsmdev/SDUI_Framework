import type { ComponentRenderProps } from '../../types/sdui';

const gapClasses: Record<string, string> = {
  NONE: 'gap-0',
  SMALL: 'gap-2',
  MEDIUM: 'gap-4',
  LARGE: 'gap-6',
  XLARGE: 'gap-8',
};

const alignClasses: Record<string, string> = {
  START: 'items-start',
  CENTER: 'items-center',
  END: 'items-end',
  STRETCH: 'items-stretch',
  BASELINE: 'items-baseline',
};

const justifyClasses: Record<string, string> = {
  START: 'justify-start',
  CENTER: 'justify-center',
  END: 'justify-end',
  BETWEEN: 'justify-between',
  AROUND: 'justify-around',
};

export function Layout({ node, renderChild }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const column = String(p.direction ?? 'ROW').toUpperCase() === 'COLUMN';
  const gap = gapClasses[String(p.gap ?? 'MEDIUM').toUpperCase()] ?? gapClasses.MEDIUM;
  const alignProp = typeof p.align === 'string' ? alignClasses[p.align.toUpperCase()] : undefined;
  const align = alignProp ?? (column ? '' : 'items-center');
  const justifyProp = typeof p.justify === 'string' ? justifyClasses[p.justify.toUpperCase()] : undefined;
  const justify = justifyProp ?? 'justify-start';
  const wrap = Boolean(p.wrap);
  const stackOnMobile = Boolean(p.stackOnMobile);
  const directionClass = column ? 'flex-col' : stackOnMobile ? 'flex-col sm:flex-row' : 'flex-row';
  const className = [
    'flex w-full',
    directionClass,
    gap,
    align,
    justify,
    wrap ? 'flex-wrap' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={className}>
      {(node.children ?? []).map((child) => renderChild(child))}
    </div>
  );
}
