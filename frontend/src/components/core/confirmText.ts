export function matchesRequiredText(typed: string, required: string, caseSensitive = false): boolean {
  if (!required.trim()) return false;
  const normalize = (s: string) => (caseSensitive ? s : s.toLowerCase());
  return normalize(typed.trim()) === normalize(required.trim());
}
