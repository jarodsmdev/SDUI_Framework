import type { ComponentRenderProps } from '../../types/sdui';
import { useFormContext } from './FormContext';
import { iconClass } from './icons';
import { fieldLabel } from './styles';

export function Checkbox({ node }: ComponentRenderProps) {
  const form = useFormContext();
  const p = node.properties ?? {};
  const name = String(p.name ?? node.id);
  const label = String(p.label ?? name);
  const checked = typeof form?.values[name] === 'boolean' ? (form.values[name] as boolean) : Boolean(p.defaultValue);
  const isSwitch = String(p.variant ?? '') === 'switch';

  if (isSwitch) {
    const onLabel = typeof p.onLabel === 'string' ? p.onLabel : undefined;
    const offLabel = typeof p.offLabel === 'string' ? p.offLabel : undefined;
    const icon = iconClass(p.icon);
    const stateText = checked ? onLabel : offLabel;
    return (
      <label className="block">
        <span className={fieldLabel}>{label}</span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => form?.setValue(name, !checked)}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 shadow-sm transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
        >
          <span className="flex items-center gap-2.5">
            <span className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'}`} aria-hidden="true">
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-[2px]'}`} />
            </span>
            {stateText ? (
              <span className={`text-xs font-semibold tracking-wide ${checked ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
                {stateText}
              </span>
            ) : null}
          </span>
          {icon ? <i className={`${icon} text-xs text-slate-400 dark:text-slate-500`} aria-hidden="true" /> : null}
        </button>
      </label>
    );
  }

  return (
    <label className="flex items-center gap-3 rounded-xl border border-transparent px-1 py-2 text-sm text-slate-700 dark:text-slate-200">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => form?.setValue(name, e.target.checked)}
        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900"
      />
      <span className="font-medium">{label}</span>
    </label>
  );
}
