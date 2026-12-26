const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[Tt ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/;

const FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function getFormatter(options: Intl.DateTimeFormatOptions, locale?: string): Intl.DateTimeFormat {
  const lang = locale ?? (typeof navigator !== 'undefined' ? navigator.language : undefined);
  const key = `${lang ?? 'default'}|${JSON.stringify(options)}`;
  let formatter = FORMATTERS.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(lang, options);
    FORMATTERS.set(key, formatter);
  }
  return formatter;
}

/**
 * Formatea fechas/horas ISO (solo fecha o fecha con hora) según el locale del
 * sistema/navegador. Devuelve `null` si el valor no es una fecha reconocible.
 * - `2026-12-26`            → fecha (sin corrimiento UTC)
 * - `2026-12-26T15:30:00`   → fecha + hora en la zona del sistema
 * - `2026-12-26T15:30:00Z`  → fecha + hora convertida a la zona del sistema
 */
export function formatDateTime(value: unknown, locale?: string): string | null {
  if (typeof value !== 'string') return null;

  const dateOnly = DATE_ONLY.exec(value);
  if (dateOnly) {
    const date = new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
    if (Number.isNaN(date.getTime())) return null;
    return getFormatter({ dateStyle: 'medium' }, locale).format(date);
  }

  if (DATE_TIME.test(value)) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return getFormatter({ dateStyle: 'medium', timeStyle: 'short' }, locale).format(date);
  }

  return null;
}
