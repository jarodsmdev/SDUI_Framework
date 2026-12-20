import { http } from './http';
import type { ViewConfiguration } from '../types/sdui';

export async function getView(viewId: string): Promise<ViewConfiguration> {
  const { data } = await http.get<ViewConfiguration>(`/ui/views/${viewId}`);
  return data;
}
