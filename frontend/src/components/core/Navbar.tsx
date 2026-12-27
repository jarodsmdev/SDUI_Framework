import type { ComponentRenderProps } from '../../types/sdui';
import { useSdui } from './SduiContext';
import { FeedbackButton } from './feedback';
import { iconClass } from './icons';
import { navTargetsOf } from './navTargets';

export function Navbar({ node, renderChild, onAction, content }: ComponentRenderProps) {
  const p = node.properties ?? {};
  const { viewId, viewTitle, theme, toggleTheme, sidebarCollapsed, toggleSidebar } = useSdui();

  const children = node.children ?? [];
  const brandIcon = iconClass(p.brandIcon) ?? 'fa-solid fa-layer-group';
  const brandTitle = typeof p.brandTitle === 'string' ? p.brandTitle : 'SDUI Platform';
  const brandSubtitle = typeof p.brandSubtitle === 'string' ? p.brandSubtitle : 'Framework PoC';
  const sectionLabel = typeof p.sectionLabel === 'string' ? p.sectionLabel : 'Secciones';
  const breadcrumbRoot = typeof p.breadcrumbRoot === 'string' ? p.breadcrumbRoot : 'Plataforma';
  const footerTitle = typeof p.footerTitle === 'string' ? p.footerTitle : undefined;
  const footerDescription = typeof p.footerDescription === 'string' ? p.footerDescription : undefined;
  const collapsible = p.collapsible !== false;
  const mobileNav = p.mobileNav !== false;
  const themeToggle = p.themeToggle !== false;

  const navTargets = navTargetsOf(node);
  const activeLabel = navTargets.find((t) => t.targetViewId === viewId)?.label ?? viewId;

  const navigate = (targetViewId: string) => {
    if (targetViewId) void onAction?.({ type: 'NAVIGATE', targetViewId });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className={`relative hidden shrink-0 border-r border-slate-200 bg-white transition-[width] duration-200 dark:border-slate-800 dark:bg-slate-900 lg:flex lg:flex-col ${sidebarCollapsed ? 'w-[84px]' : 'w-72'}`}>
          {collapsible ? (
            <FeedbackButton
              type="button"
              onClick={toggleSidebar}
              className="absolute -right-3 top-6 z-30 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
              title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
            >
              <i className={`fa-solid ${sidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-[10px]`} aria-hidden="true" />
            </FeedbackButton>
          ) : null}

          <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
              <i className={brandIcon} aria-hidden="true" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{brandTitle}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{brandSubtitle}</p>
              </div>
            )}
          </div>

          <div className="flex-1 p-3">
            {!sidebarCollapsed && sectionLabel ? (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{sectionLabel}</p>
            ) : null}
            <nav className="space-y-1">{children.map(renderChild)}</nav>
          </div>

          {!sidebarCollapsed && (footerTitle || footerDescription) ? (
            <div className="p-4">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                {footerTitle ? <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{footerTitle}</p> : null}
                {footerDescription ? <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{footerDescription}</p> : null}
              </div>
            </div>
          ) : null}
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <span>{breadcrumbRoot}</span>
                  <i className="fa-solid fa-chevron-right text-[10px]" aria-hidden="true" />
                  <span className="font-medium text-slate-700 dark:text-slate-300">{activeLabel}</span>
                </div>
                <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {viewTitle ?? 'Constructor de pantallas'}
                </h1>
              </div>
              <div className="flex items-center gap-2 self-start">
                {mobileNav && navTargets.length > 0 ? (
                  <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
                    {navTargets.map((item) => (
                      <FeedbackButton
                        key={item.targetViewId || item.label}
                        type="button"
                        onClick={() => navigate(item.targetViewId)}
                        title={item.label}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.targetViewId === viewId ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}
                      >
                        <i className={item.icon} aria-hidden="true" />
                      </FeedbackButton>
                    ))}
                  </div>
                ) : null}
                {themeToggle ? (
                  <FeedbackButton
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                    title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
                  >
                    <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} aria-hidden="true" />
                  </FeedbackButton>
                ) : null}
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6">{content}</div>
        </main>
      </div>
    </div>
  );
}
