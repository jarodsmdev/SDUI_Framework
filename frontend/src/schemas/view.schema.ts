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
