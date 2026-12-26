import type { UiNode, ActionDefinition } from '../../types/sdui';
import { componentRegistry } from '../registry/componentRegistry';
import { useSdui } from '../core/SduiContext';

interface Props {
  node: UiNode;
  content?: React.ReactNode;
}

export function DynamicRenderer({ node, content }: Props) {
  const { executeAction } = useSdui();
  const Component = componentRegistry[node.type];

  if (!Component) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
        <i className="fa-solid fa-triangle-exclamation mr-2" aria-hidden="true" />
        Componente no soportado: <span className="font-semibold">{node.type}</span>
      </div>
    );
  }

  const handleAction = async (action: ActionDefinition, payload?: Record<string, unknown>) => {
    await executeAction(action, payload);
  };

  return (
    <Component
      node={node}
      renderChild={(child) => <DynamicRenderer key={child.id} node={child} />}
      onAction={handleAction}
      content={content}
    />
  );
}
