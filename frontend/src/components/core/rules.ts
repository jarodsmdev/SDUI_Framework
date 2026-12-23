export interface RuleDefinition {
  id: string;
  label: string;
  pattern: string;
}

export interface RuleEvaluation {
  id: string;
  label: string;
  passed: boolean;
  invalid: boolean;
}

export interface IndicatorConfig {
  showProgressBar: boolean;
  showPercentage: boolean;
  showRules: boolean;
  segments: number;
  requireAllRules: boolean;
  rules: RuleDefinition[];
}

export const MAX_PATTERN_LENGTH = 200;
const MAX_SEGMENTS = 50;
export const INDICATOR_TYPE = 'RULE_PROGRESS';

export function parseRules(raw: unknown): RuleDefinition[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return [];
    const o = item as Record<string, unknown>;
    return [{
      id: typeof o.id === 'string' && o.id ? o.id : `rule-${index + 1}`,
      label: typeof o.label === 'string' ? o.label : '',
      pattern: typeof o.pattern === 'string' ? o.pattern : '',
    }];
  });
}

export function parseIndicator(raw: unknown): IndicatorConfig | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.type === 'string' && o.type !== INDICATOR_TYPE) return null;
  const rules = parseRules(o.rules);
  if (rules.length === 0) return null;
  const segmentsRaw = Number(o.segments);
  const segments = Number.isFinite(segmentsRaw) && segmentsRaw >= 1
    ? Math.min(Math.floor(segmentsRaw), MAX_SEGMENTS)
    : Math.min(rules.length, MAX_SEGMENTS);
  return {
    showProgressBar: o.showProgressBar !== false,
    showPercentage: Boolean(o.showPercentage),
    showRules: o.showRules !== false,
    segments,
    requireAllRules: Boolean(o.requireAllRules),
    rules,
  };
}

export function evaluateRules(value: string, rules: RuleDefinition[]): RuleEvaluation[] {
  return rules.map((rule) => {
    if (!rule.pattern || rule.pattern.length > MAX_PATTERN_LENGTH) {
      return { id: rule.id, label: rule.label, passed: false, invalid: true };
    }
    let re: RegExp;
    try {
      re = new RegExp(rule.pattern);
    } catch {
      return { id: rule.id, label: rule.label, passed: false, invalid: true };
    }
    let passed = false;
    try {
      passed = re.test(value);
    } catch {
      passed = false;
    }
    return { id: rule.id, label: rule.label, passed, invalid: false };
  });
}

export function rulesProgress(evals: RuleEvaluation[]): { passed: number; total: number; percent: number } {
  const total = evals.length;
  const passed = evals.filter((e) => e.passed).length;
  return { passed, total, percent: total === 0 ? 0 : Math.round((passed / total) * 100) };
}

export function allRulesPassed(evals: RuleEvaluation[]): boolean {
  return evals.every((e) => e.passed);
}
