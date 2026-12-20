import { createContext, useContext } from 'react';
import type { ActionDefinition } from '../../types/sdui';

export interface SduiContextValue {
  isModalOpen: (id: string) => boolean;
  refreshKey: number;
  activeRow: Record<string, unknown> | null;
  executeAction: (action: ActionDefinition, payload?: Record<string, unknown>) => Promise<void>;
  showToast: (message: string, variant?: 'success' | 'error') => void;
}

export const SduiContext = createContext<SduiContextValue>({
  isModalOpen: () => false,
  refreshKey: 0,
  activeRow: null,
  executeAction: async () => {},
  showToast: () => {},
});

export function useSdui() {
  return useContext(SduiContext);
}
