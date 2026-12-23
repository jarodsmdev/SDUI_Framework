import { describe, expect, it } from 'vitest';
import {
  MAX_PATTERN_LENGTH,
  allRulesPassed,
  evaluateRules,
  parseIndicator,
  parseRules,
  rulesProgress,
  type RuleDefinition,
} from '../rules';

const rules: RuleDefinition[] = [
  { id: 'r1', label: 'Minúscula', pattern: '[a-z]' },
  { id: 'r2', label: 'Mayúscula', pattern: '[A-Z]' },
  { id: 'r3', label: 'Dígito', pattern: '\\d' },
];

describe('evaluateRules', () => {
  it('marca como pasadas las reglas que cumplen el valor', () => {
    const evals = evaluateRules('abc1', rules);
    expect(evals[0].passed).toBe(true);
    expect(evals[1].passed).toBe(false);
    expect(evals[2].passed).toBe(true);
    expect(evals.every((e) => !e.invalid)).toBe(true);
  });

  it('marca como inválida una expresión regular que no compila', () => {
    const evals = evaluateRules('abc', [{ id: 'bad', label: 'Mala', pattern: '([' }]);
    expect(evals[0].invalid).toBe(true);
    expect(evals[0].passed).toBe(false);
  });

  it('marca como inválida una regla sin patrón o demasiado larga', () => {
    const empty = evaluateRules('abc', [{ id: 'e', label: '', pattern: '' }]);
    expect(empty[0].invalid).toBe(true);
    const long = evaluateRules('abc', [{ id: 'l', label: '', pattern: 'a'.repeat(MAX_PATTERN_LENGTH + 1) }]);
    expect(long[0].invalid).toBe(true);
  });

  it('no lanza excepciones con patrones que fallan en tiempo de ejecución', () => {
    const evals = evaluateRules('abc', [{ id: 'x', label: '', pattern: '(a)(?<=\\1)' }]);
    expect(evals[0].invalid).toBe(false);
  });
});

describe('rulesProgress', () => {
  it('calcula pasadas, total y porcentaje redondeado', () => {
    const evals = evaluateRules('a1', rules);
    const progress = rulesProgress(evals);
    expect(progress.total).toBe(3);
    expect(progress.passed).toBe(2);
    expect(progress.percent).toBe(67);
  });

  it('devuelve 0% sin reglas', () => {
    expect(rulesProgress([])).toEqual({ passed: 0, total: 0, percent: 0 });
  });
});

describe('allRulesPassed', () => {
  it('requiere que todas pasen (las inválidas cuentan como no pasadas)', () => {
    expect(allRulesPassed(evaluateRules('Abc1', rules))).toBe(true);
    expect(allRulesPassed(evaluateRules('abc1', rules))).toBe(false);
    expect(allRulesPassed(evaluateRules('abc', [{ id: 'b', label: '', pattern: '([' }]))).toBe(false);
  });
});

describe('parseIndicator', () => {
  it('devuelve null sin objeto, sin reglas o con tipo desconocido', () => {
    expect(parseIndicator(undefined)).toBeNull();
    expect(parseIndicator({ rules: [] })).toBeNull();
    expect(parseIndicator({ type: 'OTRO_TIPO', rules: [{ pattern: 'a' }] })).toBeNull();
  });

  it('aplica defaults y límites de segmentos', () => {
    const cfg = parseIndicator({ type: 'RULE_PROGRESS', rules });
    expect(cfg).not.toBeNull();
    expect(cfg?.showProgressBar).toBe(true);
    expect(cfg?.showPercentage).toBe(false);
    expect(cfg?.showRules).toBe(true);
    expect(cfg?.requireAllRules).toBe(false);
    expect(cfg?.segments).toBe(3);

    const custom = parseIndicator({ type: 'RULE_PROGRESS', rules, segments: 5, showPercentage: true, requireAllRules: true });
    expect(custom?.segments).toBe(5);
    expect(custom?.showPercentage).toBe(true);
    expect(custom?.requireAllRules).toBe(true);

    const huge = parseIndicator({ type: 'RULE_PROGRESS', rules, segments: 9999 });
    expect(huge?.segments).toBe(50);
  });

  it('normaliza las reglas con id y label por defecto', () => {
    const cfg = parseIndicator({ rules: [{ pattern: 'a' }, { label: 'L', pattern: 'b' }] });
    expect(cfg?.rules[0]).toEqual({ id: 'rule-1', label: '', pattern: 'a' });
    expect(cfg?.rules[1]).toEqual({ id: 'rule-2', label: 'L', pattern: 'b' });
  });
});

describe('parseRules', () => {
  it('ignora entradas que no son objetos', () => {
    expect(parseRules('nope')).toEqual([]);
    expect(parseRules([{ pattern: 'a' }, 'x', null, 42])).toHaveLength(1);
  });
});
