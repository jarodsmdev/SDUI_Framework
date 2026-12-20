import { createContext, useContext } from 'react';

export type FormValue = string | boolean | string[];
export type FormValues = Record<string, FormValue>;

interface FormContextValue {
  values: FormValues;
  setValue: (name: string, value: FormValue) => void;
  errors: Record<string, string>;
  setError: (name: string, message: string) => void;
  clearError: (name: string) => void;
}

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext() {
  return useContext(FormContext);
}
