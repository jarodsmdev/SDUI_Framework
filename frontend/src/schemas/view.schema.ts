import { z } from 'zod';

const actionSchema = z.object({
  type: z.enum(['API', 'NAVIGATE', 'OPEN_MODAL', 'CLOSE_MODAL', 'REFRESH_DATA', 'COPY_CONFIG', 'DOWNLOAD_CONFIG']),
  operationId: z.string().optional(),
  endpoint: z.string().optional(),
  method: z.string().optional(),
  targetViewId: z.string().optional(),
  targetId: z.string().optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
  confirm: z.string().optional(),
  successMessage: z.string().optional(),
});

const dataSourceSchema = z.object({
  id: z.string().optional(),
  endpoint: z.string(),
  method: z.string().optional(),
});

export const uiNodeSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    id: z.string(),
    type: z.string(),
    properties: z.record(z.string(), z.unknown()).optional(),
    children: z.array(uiNodeSchema).optional(),
    action: actionSchema.optional(),
    dataSource: dataSourceSchema.optional(),
  }),
);

export const viewConfigurationSchema = z.object({
  viewId: z.string(),
  title: z.string().optional(),
  schemaVersion: z.string(),
  configurationVersion: z.number().int().optional(),
  layout: uiNodeSchema,
});

export interface ViewIssue {
  code: string;
  path: PropertyKey[];
  message: string;
  expected?: string;
}

const EXPECTED_ES: Record<string, string> = {
  object: 'objeto',
  string: 'texto',
  number: 'número',
  boolean: 'booleano',
  array: 'lista',
};

function pathValue(root: unknown, path: PropertyKey[]): unknown {
  let current: unknown = root;
  for (const key of path) {
    if (current === null || current === undefined || typeof current !== 'object') return undefined;
    current = (current as Record<PropertyKey, unknown>)[key];
  }
  return current;
}

export function formatViewIssue(issue: ViewIssue, parsed: unknown): string {
  const path = issue.path.map(String).join('.') || 'configuración';
  if (issue.code === 'invalid_type') {
    const value = pathValue(parsed, issue.path);
    if (value === undefined) {
      return path === 'layout'
        ? 'Falta el campo obligatorio "layout": agrega un objeto con { "id": "root", "type": "PAGE", "properties": {}, "children": [] }.'
        : `Falta el campo obligatorio "${path}".`;
    }
    const expected = EXPECTED_ES[issue.expected ?? ''] ?? issue.expected ?? 'un valor válido';
    const actual = value === null
      ? 'null'
      : Array.isArray(value)
        ? 'lista'
        : EXPECTED_ES[typeof value] ?? typeof value;
    return `El campo "${path}" debe ser ${expected} (recibió: ${actual}).`;
  }
  return `JSON inválido en ${path}: ${issue.message}`;
}
