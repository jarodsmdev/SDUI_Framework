import type { UiNode } from '../../types/sdui';
import { iconClass } from './icons';

export interface NavTarget {
  label: string;
  icon: string;
  targetViewId: string;
}

export function navTargetsOf(node: UiNode): NavTarget[] {
  return (node.children ?? []).map((child) => ({
    label: typeof child.properties?.label === 'string' ? child.properties.label : child.id,
    icon: iconClass(child.properties?.icon) ?? '',
    targetViewId: typeof child.properties?.targetViewId === 'string' ? child.properties.targetViewId : '',
  }));
}

export function firstNavTarget(node: UiNode): string | undefined {
  return navTargetsOf(node).find((t) => t.targetViewId !== '')?.targetViewId;
}
