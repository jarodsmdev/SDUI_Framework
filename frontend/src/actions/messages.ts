interface ServerErrorData {
  detail?: unknown;
  errors?: unknown;
}

export function serverErrorMessage(
  e: unknown,
  fallback = 'No se pudo guardar el registro. Revisa los datos e intenta nuevamente.',
): string {
  const data = (e as { response?: { data?: ServerErrorData } }).response?.data;
  const raw = data?.errors;
  if (Array.isArray(raw) && raw.length > 0) {
    const messages = raw.map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object' && 'message' in item) return String((item as { message: unknown }).message);
      return String(item);
    });
    return messages.join(' · ');
  }
  if (typeof data?.detail === 'string' && data.detail) return data.detail;
  return fallback;
}

const SUCCESS_MESSAGES: Record<string, string> = {
  POST: 'Registro creado correctamente.',
  PUT: 'Registro actualizado correctamente.',
  PATCH: 'Registro actualizado correctamente.',
  DELETE: 'Registro eliminado correctamente.',
};

export function defaultApiSuccessMessage(method?: string): string {
  return SUCCESS_MESSAGES[(method ?? 'POST').toUpperCase()] ?? SUCCESS_MESSAGES.POST;
}
