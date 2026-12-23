import { evaluateRules, rulesProgress, type IndicatorConfig } from './rules';

export function RuleIndicator({ value, config }: { value: string; config: IndicatorConfig }) {
  const evals = evaluateRules(value, config.rules);
  const { passed, total, percent } = rulesProgress(evals);
  const filledCount = total === 0 ? 0 : Math.round((passed / total) * config.segments);

  return (
    <div className="mt-2 space-y-2">
      {config.showProgressBar ? (
        <div className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: config.segments }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                i < filledCount
                  ? 'bg-emerald-500'
                  : 'bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      ) : null}

      {config.showPercentage ? (
        <p className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {passed} de {total} requisitos cumplidos ({percent}%)
        </p>
      ) : null}

      {config.showRules ? (
        <ul className="space-y-1">
          {evals.map((r) => (
            <li
              key={r.id}
              className={`flex items-center gap-1.5 text-xs ${
                r.passed
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : r.invalid
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              <i
                className={`fa-solid w-3 text-center ${r.passed ? 'fa-circle-check' : r.invalid ? 'fa-triangle-exclamation' : 'fa-circle-xmark'}`}
                aria-hidden="true"
              />
              <span>{r.label || r.id}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
