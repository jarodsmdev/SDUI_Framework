import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getView } from './api/views'
import { http } from './api/http'
import { viewConfigurationSchema } from './schemas/view.schema'
import { DynamicRenderer } from './components/DynamicRenderer/DynamicRenderer'
import { SduiContext } from './components/core/SduiContext'
import { firstNavTarget, navTargetsOf } from './components/core/navTargets'
import { initialPaginationState, type PaginationState } from './components/core/pagination'
import { defaultApiSuccessMessage, serverErrorMessage } from './actions/messages'
import type { ActionDefinition, UiNode, ViewConfiguration } from './types/sdui'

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
  const [navbar, setNavbar] = useState<ViewConfiguration | null>(null)
  const [navbarError, setNavbarError] = useState<string | null>(null)
  const [navbarAttempt, setNavbarAttempt] = useState(0)
  const [viewId, setViewId] = useState<string | null>(null)
  const [view, setView] = useState<ViewConfiguration | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => localStorage.getItem('sidebar-collapsed') === 'true')
  const [openModals, setOpenModals] = useState<Record<string, boolean>>({})
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeRow, setActiveRow] = useState<Record<string, unknown> | null>(null)
  const [pagination, setPagination] = useState<Record<string, PaginationState>>({})
  const [paginationInitKey, setPaginationInitKey] = useState<string | null>(null)
  const viewIdRef = useRef<string | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const toastTimers = useRef(new Map<number, { expire: number; remove: number }>())
  const toastSeq = useRef(0)
  const stackRef = useRef<HTMLDivElement>(null)
  const prevTops = useRef(new Map<number, number>())

  // Estado de paginación por vista: se siembra antes de montar el contenido
  // para que TABLE y PAGINATION compartan el estado desde el primer render.
  if (view) {
    const key = `${view.viewId}#${view.configurationVersion ?? 1}`
    if (paginationInitKey !== key) {
      setPaginationInitKey(key)
      setPagination(initialPaginationState(view.layout))
    }
  }

  const setPageState = useCallback((targetId: string, patch: Partial<PaginationState>) => {
    setPagination((prev) => {
      const current = prev[targetId] ?? { page: 1, pageSize: 10, totalItems: 0 }
      return { ...prev, [targetId]: { ...current, ...patch } }
    })
  }, [])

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
        else toastTimers.current.set(t.id, { expire, remove })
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
    getView('navbar')
      .then((data) => {
        const parsed = viewConfigurationSchema.safeParse(data)
        if (!parsed.success) throw new Error('La configuración del navbar no es válida.')
        if (active) {
          const next = parsed.data as ViewConfiguration
          setNavbarError(null)
          setNavbar(next)
          setViewId((prev) => prev ?? firstNavTarget(next.layout) ?? null)
        }
      })
      .catch((e: Error) => {
        if (active) setNavbarError(e.message || 'No se pudo cargar el navbar.')
      })
    return () => { active = false }
  }, [navbarAttempt])

  useEffect(() => {
    if (!viewId) return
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

  useEffect(() => {
    viewIdRef.current = viewId
  }, [viewId])

  // Recarga silenciosa de la vista actual o del navbar cuando se guarda
  // una configuración UI desde el admin (sin pantalla de carga ni cierre de modales).
  const reloadViewSilently = useCallback(async (target: string) => {
    if (viewIdRef.current !== target) return
    try {
      const data = await getView(target)
      const parsed = viewConfigurationSchema.safeParse(data)
      if (!parsed.success) return
      if (viewIdRef.current !== target) return
      setView(parsed.data as ViewConfiguration)
    } catch {
      // ante un fallo se mantiene la vista actual ya cargada
    }
  }, [])

  const reloadNavbarSilently = useCallback(async () => {
    try {
      const data = await getView('navbar')
      const parsed = viewConfigurationSchema.safeParse(data)
      if (parsed.success) setNavbar(parsed.data as ViewConfiguration)
    } catch {
      // ante un fallo se mantiene el navbar actual ya cargado
    }
  }, [])

  const notifyUiConfigSaved = useCallback((savedViewId: unknown) => {
    if (typeof savedViewId !== 'string' || savedViewId === '') return
    if (savedViewId === 'navbar') void reloadNavbarSilently()
    else void reloadViewSilently(savedViewId)
  }, [reloadNavbarSilently, reloadViewSilently])

  const executeAction = useCallback(async (action: ActionDefinition, payload?: Record<string, unknown>) => {
    switch (action.type) {
      case 'OPEN_MODAL':
        if (action.targetId) {
          // clearRow: abrir el modal sin fila activa (p. ej. Importar) para que
          // el FORM submita POST al endpoint sin sufijo /{id}.
          const clearRow = action.payload?.clearRow === true
          setActiveRow(clearRow ? null : (payload ?? null))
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
          const res = await http.request({ url, method, data: action.payload ?? undefined })
          notifyUiConfigSaved((res.data as { viewId?: unknown } | null | undefined)?.viewId)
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
  }, [activeRow, showToast, notifyUiConfigSaved])

  const activeNav = navbar && viewId ? navTargetsOf(navbar.layout).find((t) => t.targetViewId === viewId) : undefined

  const content = (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {activeNav?.icon ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <i className={`${activeNav.icon} text-sm`} aria-hidden="true" />
              </div>
            ) : null}
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{view?.title ?? activeNav?.label ?? viewId ?? 'Vista'}</p>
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
        {!viewId ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
            <i className="fa-solid fa-triangle-exclamation mr-2" aria-hidden="true" />
            El navbar no define ninguna sección (NAV_ITEM con targetViewId).
          </div>
        ) : (
          <>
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
          </>
        )}
      </div>
    </section>
  )

  let shell: React.ReactNode
  if (navbarError) {
    shell = (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm dark:border-rose-900/60 dark:bg-slate-900">
          <i className="fa-solid fa-circle-exclamation text-2xl text-rose-500" aria-hidden="true" />
          <h1 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">No se pudo cargar el navbar</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{navbarError}</p>
          <button
            type="button"
            onClick={() => setNavbarAttempt((a) => a + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <i className="fa-solid fa-rotate-right" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      </div>
    )
  } else if (navbar) {
    shell = <DynamicRenderer node={navbar.layout} content={content} />
  } else {
    shell = (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
          <i className="fa-solid fa-circle-notch fa-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
          Cargando navbar…
        </div>
      </div>
    )
  }

  return (
    <SduiContext.Provider
      value={{
        isModalOpen: (id: string) => Boolean(openModals[id]),
        refreshKey,
        activeRow,
        executeAction,
        showToast,
        viewId: viewId ?? '',
        viewTitle: view?.title,
        theme,
        toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
        sidebarCollapsed,
        toggleSidebar: () => setSidebarCollapsed((v) => !v),
        pagination,
        setPageState,
        notifyUiConfigSaved,
      }}
    >
      <>
        {shell}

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
      </>
    </SduiContext.Provider>
  )
}

export default App
