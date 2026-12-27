import { useRef, useState, type ComponentProps, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

export type FeedbackMode = 'both' | 'press' | 'ripple' | 'pulse' | 'none';

const VALID_MODES: string[] = ['both', 'press', 'ripple', 'pulse', 'none'];

export function feedbackMode(value: unknown): FeedbackMode {
  return typeof value === 'string' && VALID_MODES.includes(value) ? (value as FeedbackMode) : 'both';
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

function useButtonFeedback(mode: FeedbackMode, className: string) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const seq = useRef(0);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (mode === 'none' || mode === 'press' || mode === 'pulse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const id = ++seq.current;
    const size = Math.hypot(rect.width, rect.height) * 2;
    setRipples((r) => [...r, { id, x: e.clientX - rect.left, y: e.clientY - rect.top, size }]);
    window.setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 600);
  };

  // Si el caller ya declara posición (absolute/fixed/relative/sticky, con o sin
  // variante), NO agregamos `relative`: en Tailwind gana el que va después en el
  // CSS y pisaría un `absolute` del caller. Esa posición ya sirve de contexto
  // de posicionamiento para el ripple.
  const positioned = /(?:^|\s)(?:\S+:)?(?:absolute|fixed|relative|sticky)(?:\s|$)/.test(className);
  const positionClass = positioned ? '' : 'relative ';

  const feedbackClass =
    mode === 'none'
      ? ''
      : mode === 'press'
        ? 'active:scale-[0.97]'
        : mode === 'pulse'
          ? 'sdui-pulse-click'
          : mode === 'ripple'
            ? `${positionClass}overflow-hidden`
            : `${positionClass}overflow-hidden active:scale-[0.97]`;

  const rippleNodes: ReactNode =
    mode === 'none' || mode === 'press' || mode === 'pulse' || ripples.length === 0
      ? null
      : ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="sdui-ripple"
            style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
          />
        ));

  return { feedbackClass, rippleNodes, onPointerDown };
}

export function FeedbackButton({
  mode = 'both',
  className = '',
  children,
  ...rest
}: { mode?: FeedbackMode } & ComponentProps<'button'>) {
  const { feedbackClass, rippleNodes, onPointerDown } = useButtonFeedback(mode, className);
  return (
    <button {...rest} onPointerDown={onPointerDown} className={`${className} cursor-pointer ${feedbackClass}`.trim()}>
      {rippleNodes}
      {children}
    </button>
  );
}
