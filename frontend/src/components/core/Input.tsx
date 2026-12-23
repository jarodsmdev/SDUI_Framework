import type { ComponentRenderProps } from '../../types/sdui';
import { useFormContext } from './FormContext';
import { RuleIndicator } from './RuleIndicator';
import { parseIndicator } from './rules';
import { fieldLabel, inputBorderError, inputBorderIdle, inputControl } from './styles';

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
  const error = form?.errors[name];
  const indicator = parseIndicator(p.indicator);

  return (
    <label className="block">
      <span className={fieldLabel}>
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
        className={`${inputControl} ${error ? inputBorderError : inputBorderIdle}`}
      />
      {error ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          <i className="fa-solid fa-circle-xmark" aria-hidden="true" />
          {error}
        </p>
      ) : null}
      {indicator ? <RuleIndicator value={value} config={indicator} /> : null}
    </label>
  );
}
