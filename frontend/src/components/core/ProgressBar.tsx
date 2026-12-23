import type { ComponentRenderProps } from '../../types/sdui';
import { computeProgressPercent } from './progress';

const variantClasses: Record<string, string> = {
  PRIMARY: 'bg-blue-600 dark:bg-blue-500',
  SUCCESS: 'bg-emerald-500',
  DANGER: 'bg-rose-500',
  WARNING: 'bg-amber-500',
};

const sizeClasses: Record<string, string> = {
  SMALL: 'h-1.5',
  MEDIUM: 'h-2.5',
  LARGE: 'h-4',
};

export function ProgressBar({ node }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const indeterminate = Boolean(p.indeterminate);
  const value = Number(p.value ?? 0);
  const max = Number(p.max ?? 100);
  const percent = computeProgressPercent(value, max);
  const rtl = String(p.direction ?? 'LEFT_TO_RIGHT').toUpperCase() === 'RIGHT_TO_LEFT';
  const showPercentage = p.showPercentage !== false;
  const animated = p.animated !== false;
  const label = typeof p.label === 'string' ? p.label : undefined;
  const sizeClass = sizeClasses[String(p.size ?? 'MEDIUM').toUpperCase()] ?? sizeClasses.MEDIUM;
  const variantClass = variantClasses[String(p.variant ?? 'PRIMARY').toUpperCase()] ?? variantClasses.PRIMARY;

  const showHeader = Boolean(label) || (showPercentage && !indeterminate);

  return (
    <div className="w-full">
      {showHeader ? (
        <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-200">{label ?? ''}</span>
          {showPercentage && !indeterminate ? (
            <span className="tabular-nums text-slate-500 dark:text-slate-400">{percent}%</span>
          ) : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : percent}
        aria-valuetext={indeterminate ? 'En curso' : `${percent}%`}
        aria-label={label ?? 'Progreso'}
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${sizeClass}`}
      >
        <div
          className={`h-full rounded-full ${variantClass} ${
            indeterminate
              ? 'w-2/5 sdui-progress-indeterminate'
              : `${animated ? 'transition-[width] duration-500 ease-out' : ''} ${rtl ? 'ml-auto' : ''}`
          }`}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>

      {!label && showPercentage && !indeterminate ? (
        <p className="mt-1 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">{percent}%</p>
      ) : null}
    </div>
  );
}
