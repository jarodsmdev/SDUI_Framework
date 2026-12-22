import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getView } from './api/views'
import { http } from './api/http'
import { viewConfigurationSchema } from './schemas/view.schema'
import { DynamicRenderer } from './components/DynamicRenderer/DynamicRenderer'
import { SduiContext } from './components/core/SduiContext'
import { defaultApiSuccessMessage, serverErrorMessage } from './actions/messages'
import type { ActionDefinition, UiNode, ViewConfiguration } from './types/sdui'

const VIEWS = [
  { id: 'users-page', label: 'Usuarios', icon: 'fa-solid fa-users' },
  { id: 'products-page', label: 'Productos', icon: 'fa-solid fa-box' },
  { id: 'orders-page', label: 'Órdenes', icon: 'fa-solid fa-file-invoice' },
  { id: 'admin-configs-page', label: 'Configuraciones', icon: 'fa-solid fa-sliders' },
]

type Theme = 'light' | 'dark'

function getInitialTheme(): Theme {
  const saved = localStorage.getItem('theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function collectModalIds(node: UiNode): string[] {
  const ids = node.type === 'MODAL' || node.type === 'CONFIRM_MODAL' ? [node.id] : []
  for (const child of node.children ?? []) ids.push(...collectModalIds(child))
  return ids
}

function resolveEndpoint(template: string, row?: Record<string, unknown>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(row?.[key] ?? ''))
}

const TOAST_DURATION_MS = 3500
const TOAST_EXIT_MS = 240
const MAX_VISIBLE_TOASTS = 3

interface ToastItem {
  id: number
  message: string
  variant: 'success' | 'error'
  leaving: boolean
}

function App() {
  const [viewId, setViewId] = useState(VIEWS[0].id)
  const [view, setView] = useState<ViewConfiguration | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => localStorage.getItem('sidebar-collapsed') === 'true')
  const [openModals, setOpenModals] = useState<Record<string, boolean>>({})
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeRow, setActiveRow] = useState<Record<string, unknown> | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const toastTimers = useRef(new Map<number, { expire: number; remove: number }>())
  const toastSeq = useRef(0)
  const stackRef = useRef<HTMLDivElement>(null)
  const prevTops = useRef(new Map<number, number>())

  const showToast = useCallback((message: string, variant: 'success' | 'error' = 'success') => {
    toastSeq.current += 1
    setToasts((prev) => [...prev, { id: toastSeq.current, message, variant, leaving: false }])
  }, [])

  const closeToast = useCallback((id: number) => {
    const entry = toastTimers.current.get(id)
    if (entry) {
      window.clearTimeout(entry.expire)
      window.clearTimeout(entry.remove)
    }
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    const remove = window.setTimeout(() => {
      toastTimers.current.delete(id)
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, TOAST_EXIT_MS)
    toastTimers.current.set(id, { expire: 0, remove })
  }, [])

  useEffect(() => {
    toasts.slice(0, MAX_VISIBLE_TOASTS).forEach((t) => {
      if (t.leaving || toastTimers.current.has(t.id)) return
      const expire = window.setTimeout(() => {
        setToasts((prev) => prev.map((x) => (x.id === t.id ? { ...x, leaving: true } : x)))
        const remove = window.setTimeout(() => {
          toastTimers.current.delete(t.id)
          setToasts((prev) => prev.filter((x) => x.id !== t.id))
        }, TOAST_EXIT_MS)
        const entry = toastTimers.current.get(t.id)
        if (entry) entry.remove = remove
        else toastTimers.current.set(t.id, { expire: 0, remove })
      }, TOAST_DURATION_MS)
      toastTimers.current.set(t.id, { expire, remove: 0 })
    })
  }, [toasts])

  useEffect(() => () => {
    toastTimers.current.forEach((entry) => {
      window.clearTimeout(entry.expire)
      window.clearTimeout(entry.remove)
    })
    toastTimers.current.clear()
  }, [])

  useLayoutEffect(() => {
    const container = stackRef.current
    if (!container) return
    const next = new Map<number, number>()
    for (const child of Array.from(container.children)) {
      const el = child as HTMLElement
      const rawId = el.dataset.toastId
      if (rawId === undefined) continue
      const id = Number(rawId)
      const top = el.offsetTop
      next.set(id, top)
      const prev = prevTops.current.get(id)
      if (prev === undefined || prev === top || el.classList.contains('sdui-toast-out')) continue
      const delta = prev - top
      el.getAnimations().forEach((animation) => animation.cancel())
      el.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0px)' }], {
        duration: 280,
        easing: 'cubic-bezier(0.21, 1.02, 0.73, 1)',
      })
    }
    prevTops.current = next
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(sidebarCollapsed))
  }, [sidebarCollapsed])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    getView(viewId)
      .then((data) => {
        const parsed = viewConfigurationSchema.safeParse(data)
        if (!parsed.success) throw new Error('La configuración recibida no es válida.')
        if (active) {
          const next = parsed.data as ViewConfiguration
          setView(next)
          const modalState: Record<string, boolean> = {}
          for (const id of collectModalIds(next.layout)) modalState[id] = false
          setOpenModals(modalState)
          setActiveRow(null)
        }
      })
      .catch((e: Error) => {
        if (active) setError(e.message || 'No se pudo cargar la vista.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [viewId])

  const executeAction = useCallback(async (action: ActionDefinition, payload?: Record<string, unknown>) => {
    switch (action.type) {
      case 'OPEN_MODAL':
        if (action.targetId) {
          setActiveRow(payload ?? null)
          setOpenModals((m) => ({ ...m, [action.targetId!]: true }))
        }
        break
      case 'CLOSE_MODAL':
        if (action.targetId) setOpenModals((m) => ({ ...m, [action.targetId!]: false }))
        else setOpenModals((m) => Object.fromEntries(Object.keys(m).map((k) => [k, false])))
        setActiveRow(null)
        break
      case 'REFRESH_DATA':
        setRefreshKey((k) => k + 1)
        break
      case 'NAVIGATE':
        if (action.targetViewId) setViewId(action.targetViewId)
        break
      case 'API': {
        if (!action.endpoint) return
        try {
          const url = resolveEndpoint(action.endpoint, payload ?? activeRow ?? undefined).replace('/api/v1', '')
          const method = action.method ?? 'POST'
          await http.request({ url, method, data: action.payload ?? undefined })
          setRefreshKey((k) => k + 1)
          showToast(action.successMessage ?? defaultApiSuccessMessage(method))
        } catch (err) {
          showToast(serverErrorMessage(err, 'La operación no se pudo completar. Intenta nuevamente.'), 'error')
        }
        break
      }
      case 'COPY_CONFIG': {
        const row = payload ?? activeRow
        if (!row) return
        const text = typeof row.configuration === 'string' ? row.configuration : JSON.stringify(row, null, 2)
        try {
          await navigator.clipboard.writeText(text)
          showToast('Configuración copiada al portapapeles.')
        } catch {
          showToast('No se pudo copiar la configuración.')
        }
        break
      }
      case 'DOWNLOAD_CONFIG': {
        const row = payload ?? activeRow
        if (!row) return
        const text = typeof row.configuration === 'string' ? row.configuration : JSON.stringify(row, null, 2)
        const fileName = `${String(row.viewId ?? 'configuracion')}.json`
        const blob = new Blob([text], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = fileName
        anchor.click()
        URL.revokeObjectURL(url)
        showToast(`Descarga de ${fileName} iniciada.`)
        break
      }
      default:
        break
    }
  }, [activeRow, showToast])

  const activeView = VIEWS.find((v) => v.id === viewId) ?? VIEWS[0]
  const isModalOpen = (id: string) => Boolean(openModals[id])

  return (
    <SduiContext.Provider value={{ isModalOpen, refreshKey, activeRow, executeAction, showToast }}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="mx-auto flex min-h-screen max-w-[1600px]">
          <aside className={`relative hidden shrink-0 border-r border-slate-200 bg-white transition-[width] duration-200 dark:border-slate-800 dark:bg-slate-900 lg:flex lg:flex-col ${sidebarCollapsed ? 'w-[84px]' : 'w-72'}`}>
            <button
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="absolute -right-3 top-6 z-30 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
              title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
            >
              <i className={`fa-solid ${sidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-[10px]`} aria-hidden="true" />
            </button>

            <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                <i className="fa-solid fa-layer-group" aria-hidden="true" />
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">SDUI Platform</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">Framework PoC</p>
                </div>
              )}
            </div>

            <div className="flex-1 p-3">
              {!sidebarCollapsed && <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Secciones</p>}
              <nav className="space-y-1">
                {VIEWS.map((v) => {
                  const active = v.id === viewId
                  return (
                    <button
                      key={v.id}
                      onClick={() => setViewId(v.id)}
                      title={sidebarCollapsed ? v.label : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'} ${sidebarCollapsed ? 'justify-center' : ''}`}
                    >
                      <i className={`${v.icon} w-4 shrink-0 text-center ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} aria-hidden="true" />
                      {!sidebarCollapsed && <span className="truncate">{v.label}</span>}
                    </button>
                  )
                })}
              </nav>
            </div>

            {!sidebarCollapsed && (
              <div className="p-4">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Renderizado por JSON</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">La vista se construye desde la configuración publicada por el backend.</p>
                </div>
              </div>
            )}
          </aside>

          <main className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                    <span>Plataforma</span>
                    <i className="fa-solid fa-chevron-right text-[10px]" aria-hidden="true" />
                    <span className="font-medium text-slate-700 dark:text-slate-300">{activeView.label}</span>
                  </div>
                  <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{view?.title ?? 'Constructor de pantallas'}</h1>
                </div>
                <div className="flex items-center gap-2 self-start">
                  <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
                    {VIEWS.map((v) => (
                      <button key={v.id} onClick={() => setViewId(v.id)} title={v.label} className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${v.id === viewId ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>
                        <i className={v.icon} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                    title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
                  >
                    <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </header>

            <div className="p-4 sm:p-6">
              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <i className={`${activeView.icon} text-sm`} aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{view?.title ?? activeView.label}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Vista: <span className="font-mono">{viewId}</span>{view?.schemaVersion ? <span> · schema {view.schemaVersion}</span> : null}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Publicada
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  {loading && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                      <i className="fa-solid fa-circle-notch fa-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      Cargando configuración de la vista…
                    </div>
                  )}
                  {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                      <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-medium">No se pudo cargar la vista</p>
                        <p className="mt-1 text-rose-700 dark:text-rose-400">{error}</p>
                      </div>
                    </div>
                  )}
                  {!loading && !error && view && <DynamicRenderer node={view.layout} />}
                </div>
              </section>
            </div>
          </main>
        </div>

        {toasts.length > 0 ? (
          <div ref={stackRef} className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2.5">
            {toasts.slice(0, MAX_VISIBLE_TOASTS).map((t) => (
              <div key={t.id} data-toast-id={t.id} className={`relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-xl ${t.variant === 'error' ? 'border-rose-700 bg-rose-900 dark:border-rose-600 dark:bg-rose-950' : 'border-slate-700 bg-slate-900 dark:border-slate-600 dark:bg-slate-800'} ${t.leaving ? 'sdui-toast-out' : 'sdui-toast-in'}`} role="status">
                <i className={`fa-solid ${t.variant === 'error' ? 'fa-circle-exclamation text-rose-400' : 'fa-circle-check text-emerald-400'}`} aria-hidden="true" />
                <span>{t.message}</span>
                <button
                  type="button"
                  onClick={() => closeToast(t.id)}
                  aria-label="Cerrar notificación"
                  className="-mr-1 ml-1 rounded-md p-1 text-white/50 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                </button>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[3px] ${t.variant === 'error' ? 'bg-rose-400' : 'bg-emerald-400'} sdui-toast-progress`}
                  style={{ animationDuration: `${TOAST_DURATION_MS}ms`, animationPlayState: t.leaving ? 'paused' : 'running' }}
                />
              </div>
            ))}
            {toasts.length > MAX_VISIBLE_TOASTS ? (
              <div
                className="sdui-toast-in rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold tabular-nums text-white shadow-xl dark:border-slate-600 dark:bg-slate-800"
                role="status"
                aria-label={`${toasts.length - MAX_VISIBLE_TOASTS} notificaciones pendientes`}
              >
                +{toasts.length - MAX_VISIBLE_TOASTS}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </SduiContext.Provider>
  )
}

export default App
