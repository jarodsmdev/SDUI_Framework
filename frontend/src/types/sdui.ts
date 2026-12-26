export type ActionType = 'API' | 'NAVIGATE' | 'OPEN_MODAL' | 'CLOSE_MODAL' | 'REFRESH_DATA' | 'COPY_CONFIG' | 'DOWNLOAD_CONFIG';

export interface ActionDefinition {
  type: ActionType;
  operationId?: string;
  endpoint?: string;
  method?: string;
  targetViewId?: string;
  targetId?: string;
  payload?: Record<string, unknown>;
  confirm?: string;
  successMessage?: string;
}

export interface DataSourceDefinition {
  id?: string;
  endpoint: string;
  method?: string;
}

export interface UiNode {
  id: string;
  type: string;
  properties?: Record<string, unknown>;
  children?: UiNode[];
  action?: ActionDefinition;
  dataSource?: DataSourceDefinition;
}

export interface ViewConfiguration {
  viewId: string;
  title?: string;
  schemaVersion: string;
  configurationVersion?: number;
  layout: UiNode;
}

export interface ComponentRenderProps {
  node: UiNode;
  renderChild: (child: UiNode) => React.ReactNode;
  onAction?: (action: ActionDefinition, payload?: Record<string, unknown>) => Promise<void>;
  content?: React.ReactNode;
}
