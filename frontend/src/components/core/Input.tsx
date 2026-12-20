import type { ComponentRenderProps } from '../../types/sdui';
import { useFormContext } from './FormContext';

export function Input({ node }: ComponentRenderProps) {
  const form = useFormContext();
  const p = node.properties ?? {};
  const name = String(p.name ?? node.id);
  const label = String(p.label ?? name);
  const type = String(p.inputType ?? 'TEXT').toLowerCase();
  const inputType =
    type === 'datetime' ? 'datetime-local'
      : type === 'date' ? 'date'
        : type === 'number' ? 'number'
          : type === 'email' ? 'email'
            : type === 'password' ? 'password'
              : 'text';
  const value = typeof form?.values[name] === 'string' ? (form.values[name] as string) : '';
  const required = Boolean(p.required);

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </span>
      <input
        type={inputType}
        name={name}
        placeholder={p.placeholder ? String(p.placeholder) : undefined}
        required={required}
        value={value}
        onChange={(e) => form?.setValue(name, e.target.value)}
        className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/10"
      />
    </label>
  );
}
