import { createContext, useContext } from 'react';
import type { ActionDefinition } from '../../types/sdui';
import type { PaginationState } from './pagination';

export interface SduiContextValue {
  isModalOpen: (id: string) => boolean;
  refreshKey: number;
  activeRow: Record<string, unknown> | null;
  executeAction: (action: ActionDefinition, payload?: Record<string, unknown>) => Promise<void>;
  showToast: (message: string, variant?: 'success' | 'error') => void;
  viewId: string;
  viewTitle?: string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  pagination: Record<string, PaginationState>;
  setPageState: (targetId: string, patch: Partial<PaginationState>) => void;
  notifyUiConfigSaved: (savedViewId: unknown) => void;
}

export const SduiContext = createContext<SduiContextValue>({
  isModalOpen: () => false,
  refreshKey: 0,
  activeRow: null,
  executeAction: async () => {},
  showToast: () => {},
  viewId: '',
  theme: 'light',
  toggleTheme: () => {},
  sidebarCollapsed: false,
  toggleSidebar: () => {},
  pagination: {},
  setPageState: () => {},
  notifyUiConfigSaved: () => {},
});

export function useSdui() {
  return useContext(SduiContext);
}
