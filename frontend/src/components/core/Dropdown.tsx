import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ActionDefinition, ComponentRenderProps } from '../../types/sdui';
import { useSdui } from './SduiContext';

export interface DropdownMenuItem {
  label: string;
  icon?: string;
  variant?: 'primary' | 'danger' | 'secondary';
  action: ActionDefinition;
}

export interface DropdownMenuSeparator {
  separator: true;
}

export type DropdownMenuEntry = DropdownMenuItem | DropdownMenuSeparator;

interface DropdownMenuProps {
  items: DropdownMenuEntry[];
  payload?: Record<string, unknown>;
  triggerLabel?: string;
  triggerIcon?: string;
}

interface MenuPosition {
  top: number;
  left: number;
}

const MENU_MARGIN = 8;
const MENU_GAP = 6;

export function DropdownMenu({ items, payload, triggerLabel, triggerIcon }: DropdownMenuProps) {
  const { executeAction } = useSdui();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const btn = buttonRef.current;
    const menu = menuRef.current;
    if (!btn || !menu) return;
    const b = btn.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    let top = b.bottom + MENU_GAP;
    if (top + m.height > window.innerHeight - MENU_MARGIN) {
      top = b.top - m.height - MENU_GAP;
      if (top < MENU_MARGIN) top = MENU_MARGIN;
    }
    let left = b.right - m.width;
    if (left < MENU_MARGIN) left = MENU_MARGIN;
    if (left + m.width > window.innerWidth - MENU_MARGIN) left = window.innerWidth - m.width - MENU_MARGIN;
    setPos({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    place();
    const close = () => setOpen(false);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={triggerLabel ?? 'Acciones'}
        title={triggerLabel ?? 'Acciones'}
      >
        {triggerIcon ? <i className={triggerIcon} aria-hidden="true" /> : <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />}
        {triggerLabel ? <span>{triggerLabel}</span> : null}
      </button>
      {open ? (
        <div
          ref={menuRef}
          style={{ position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden' }}
          className="z-40 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-2xl shadow-slate-900/25 ring-1 ring-slate-900/10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/50 dark:ring-slate-600/70"
          role="menu"
        >
          {items.map((item, i) =>
            'separator' in item ? (
              <div key={i} role="separator" className="my-1 border-t border-slate-200 dark:border-slate-700" />
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  void executeAction(item.action, payload).catch(() => undefined);
                }}
                className={itemClass(item.variant)}
              >
                {item.icon ? <i className={`${item.icon} w-4 text-center text-[13px]`} aria-hidden="true" /> : null}
                <span>{item.label}</span>
              </button>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}

function itemClass(variant?: string): string {
  const base = 'flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-sm font-medium transition';
  if (variant === 'danger') return `${base} text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10`;
  if (variant === 'primary') return `${base} text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10`;
  return `${base} text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800`;
}

export function Dropdown({ node }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const items = Array.isArray(p.items) ? (p.items as DropdownMenuEntry[]) : [];
  const triggerLabel = typeof p.label === 'string' ? p.label : undefined;
  const triggerIcon = typeof p.icon === 'string' ? p.icon : undefined;
  return <DropdownMenu items={items} triggerLabel={triggerLabel} triggerIcon={triggerIcon} />;
}
