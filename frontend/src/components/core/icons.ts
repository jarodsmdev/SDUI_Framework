const FA_STYLE_TOKENS = new Set([
  'fa',
  'fas',
  'far',
  'fal',
  'fat',
  'fad',
  'fab',
  'fa-solid',
  'fa-regular',
  'fa-light',
  'fa-thin',
  'fa-duotone',
  'fa-brands',
  'fa-classic',
]);

export function iconClass(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const tokens = value.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return undefined;
  const [first, ...rest] = tokens;
  if (FA_STYLE_TOKENS.has(first)) return tokens.join(' ');
  if (first.startsWith('fa-')) return ['fa-solid', ...tokens].join(' ');
  return ['fa-solid', `fa-${first}`, ...rest].join(' ');
}
