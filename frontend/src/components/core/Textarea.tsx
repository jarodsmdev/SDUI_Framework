import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ComponentRenderProps } from '../../types/sdui';
import { formatViewIssue, viewConfigurationSchema } from '../../schemas/view.schema';
import { useFormContext } from './FormContext';
import { useSdui } from './SduiContext';
import { FeedbackButton } from './feedback';
import { fieldLabel, searchNavButton } from './styles';

export type TextareaValidation = {
  message: string | null;
  line: number | null;
  kind: 'required' | 'syntax' | 'schema' | null;
};

function lineFromParseError(message: string, text: string): number | null {
  const lineMatch = message.match(/line (\d+)/i);
  if (lineMatch) return Number(lineMatch[1]);
  const posMatch = message.match(/position (\d+)/i);
  if (posMatch) return text.slice(0, Number(posMatch[1])).split('\n').length;
  return null;
}

function lineOfKey(text: string, key: string): number | null {
  const idx = text.indexOf(`"${key}"`);
  if (idx < 0) return null;
  return text.slice(0, idx).split('\n').length;
}

export function validateTextareaDetailed(value: string, props: Record<string, unknown>): TextareaValidation {
  const required = Boolean(props.required);
  const trimmed = value.trim();
  if (!trimmed) {
    return required
      ? { message: 'Este campo es obligatorio.', line: null, kind: 'required' }
      : { message: null, line: null, kind: null };
  }
  if (!Boolean(props.json)) return { message: null, line: null, kind: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    const msg = (e as Error).message;
    const line = lineFromParseError(msg, value) ?? Math.max(value.split('\n').length, 1);
    return { message: `JSON inválido: ${msg}`, line, kind: 'syntax' };
  }
  if (String(props.jsonSchema ?? 'view') === 'view') {
    const result = viewConfigurationSchema.safeParse(parsed);
    if (!result.success) {
      const issue = result.error.issues[0];
      const message = formatViewIssue(issue, parsed);
      const first = issue?.path[0];
      const line = (first === undefined ? null : lineOfKey(value, String(first))) ?? 1;
      return { message, line, kind: 'schema' };
    }
  }
  return { message: null, line: null, kind: null };
}

export function validateTextareaValue(value: string, props: Record<string, unknown>): string | null {
  return validateTextareaDetailed(value, props).message;
}

export function reformatJson(value: string, pretty: boolean): string | null {
  try {
    const parsed = JSON.parse(value);
    return pretty ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
  } catch {
    return null;
  }
}

export function Textarea({ node }: ComponentRenderProps) {
  const form = useFormContext();
  const { activeRow } = useSdui();
  const p = node.properties ?? {};
  const name = String(p.name ?? node.id);
  const label = String(p.label ?? name);
  const rows = typeof p.rows === 'number' ? p.rows : 12;
  const required = Boolean(p.required);
  const readOnly = Boolean(p.readOnly);
  const isJson = Boolean(p.json);
  const filePick = Boolean(p.filePick) && !readOnly && Boolean(form);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toggleName = typeof p.formatToggle === 'string' ? p.formatToggle : null;
  const toggleValue = Boolean(form && toggleName && form.values[toggleName]);
  const [pretty, setPretty] = useState(true);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [matchIndex, setMatchIndex] = useState(0);
  const [caret, setCaret] = useState({ line: 1, col: 1 });
  const gutterRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const [taWidth, setTaWidth] = useState(0);

  const stored = form
    ? typeof form.values[name] === 'string'
      ? (form.values[name] as string)
      : ''
    : typeof activeRow?.[name] === 'string'
      ? (activeRow[name] as string)
      : '';

  const value = useMemo(() => {
    if (!stored) return stored;
    if (!readOnly || !isJson) return stored;
    return reformatJson(stored, pretty) ?? stored;
  }, [readOnly, isJson, pretty, stored]);

  useEffect(() => {
    if (!form || !toggleName) return;
    const current = form.values[name];
    if (typeof current !== 'string' || !current.trim()) return;
    const next = reformatJson(current, toggleValue);
    if (next !== null && next !== current) {
      form.setValue(name, next);
      const { message, line } = validateTextareaDetailed(next, p);
      if (message) {
        form.setError(name, message);
        setErrorLine(line);
      } else {
        form.clearError(name);
        setErrorLine(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reformatear solo al cambiar el switch
  }, [toggleValue]);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const hay = value.toLowerCase();
    const out: Array<[number, number]> = [];
    let from = 0;
    for (;;) {
      const i = hay.indexOf(q, from);
      if (i === -1) break;
      out.push([i, i + q.length]);
      from = i + q.length;
    }
    return out;
  }, [query, value]);

  const goToMatch = (index: number, focusTextarea = true) => {
    if (matches.length === 0) return;
    const idx = ((index % matches.length) + matches.length) % matches.length;
    const [start, end] = matches[idx];
    setMatchIndex(idx);
    const ta = textareaRef.current;
    if (!ta) return;
    if (focusTextarea) ta.focus();
    ta.setSelectionRange(start, end);
    const lh = Number.parseFloat(window.getComputedStyle(ta).lineHeight) || 19.5;
    const lineIdx = value.slice(0, start).split('\n').length - 1;
    ta.scrollTop = Math.max(0, lineIdx * lh - ta.clientHeight / 2 + lh);
  };

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    if (query.trim()) goToMatch(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- enfocar y posicionar al abrir la búsqueda
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || !query.trim()) return;
    goToMatch(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ir a la primera coincidencia al cambiar la búsqueda
  }, [query]);

  useEffect(() => {
    if (matchIndex >= matches.length) setMatchIndex(0);
  }, [matches.length, matchIndex]);

  useLayoutEffect(() => {
    if (!searchOpen) return;
    const ta = textareaRef.current;
    if (ta) setTaWidth(ta.clientWidth);
    if (preRef.current) preRef.current.scrollTop = ta?.scrollTop ?? 0;
  }, [value, searchOpen]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    const ro = new ResizeObserver(() => setTaWidth(ta.clientWidth));
    ro.observe(ta);
    return () => ro.disconnect();
  }, []);

  const updateCaret = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart ?? 0;
    const before = value.slice(0, pos);
    setCaret({ line: before.split('\n').length, col: pos - before.lastIndexOf('\n') });
  };

  const applyValidation = (next: string) => {
    if (!form) return;
    const { message, line } = validateTextareaDetailed(next, p);
    if (message) {
      form.setError(name, message);
      setErrorLine(line);
    } else {
      form.clearError(name);
      setErrorLine(null);
    }
  };

  const error = form?.errors[name];
  const showGutter = isJson;
  const lineCount = showGutter ? Math.max(value.split('\n').length, 1) : 0;
  const currentMatch = matches.length > 0 ? matches[Math.min(matchIndex, matches.length - 1)] : null;

  const stateClasses = readOnly
    ? 'cursor-default border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400'
    : error
      ? 'border-rose-400 text-slate-900 focus:border-rose-500 focus:ring-rose-500/10 dark:border-rose-500/60 dark:text-slate-100 dark:focus:border-rose-400 dark:focus:ring-rose-400/10'
      : 'border-slate-300 text-slate-900 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-500/10 dark:border-slate-700 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/10';
  const textareaBg = searchOpen
    ? 'bg-transparent'
    : readOnly
      ? 'bg-slate-50 dark:bg-slate-950'
      : 'bg-white dark:bg-slate-900';
  const preBg = readOnly ? 'bg-slate-50 dark:bg-slate-950' : 'bg-white dark:bg-slate-900';

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    if (preRef.current) preRef.current.scrollTop = e.currentTarget.scrollTop;
  };

  return (
    <label className="block md:col-span-2">
      <span className={fieldLabel}>
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </span>
      {readOnly && isJson ? (
        <div className="mb-2 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Mostrar JSON</span>
          <FeedbackButton
            type="button"
            role="switch"
            aria-checked={pretty}
            onClick={() => setPretty((v) => !v)}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <span className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${pretty ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'}`} aria-hidden="true">
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${pretty ? 'translate-x-[18px]' : 'translate-x-[2px]'}`} />
            </span>
            <span className="min-w-[76px] text-right">{pretty ? (typeof p.onLabel === 'string' ? p.onLabel : '') : (typeof p.offLabel === 'string' ? p.offLabel : '')}</span>
          </FeedbackButton>
        </div>
      ) : null}
      <div className="relative">
        {searchOpen ? (
          <pre
            ref={preRef}
            aria-hidden="true"
            style={{ width: taWidth || undefined }}
            className={`pointer-events-none absolute bottom-px left-px right-px top-px overflow-hidden whitespace-pre-wrap break-words rounded-xl px-3.5 py-2.5 font-mono text-xs leading-relaxed text-transparent ${showGutter ? 'pl-14' : ''} ${preBg}`}
          >
            {currentMatch ? (
              <>
                {value.slice(0, currentMatch[0])}
                <mark className="bg-amber-300/70 text-transparent dark:bg-amber-500/50">{value.slice(currentMatch[0], currentMatch[1])}</mark>
                {value.slice(currentMatch[1])}
              </>
            ) : (
              value
            )}
          </pre>
        ) : null}
        {showGutter ? (
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-14 overflow-hidden rounded-l-xl border-r border-t border-slate-200 bg-slate-100 px-2 pb-2.5 pt-2.5 text-right font-mono text-xs leading-relaxed text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600"
          >
            {Array.from({ length: lineCount }, (_, i) => {
              const isErrorLine = Boolean(error) && (errorLine ?? 1) === i + 1;
              return (
                <div key={i} className={`flex items-center justify-end gap-1 ${isErrorLine ? 'font-semibold text-rose-500 dark:text-rose-400' : ''}`}>
                  {isErrorLine ? <i className="fa-solid fa-circle-xmark text-[10px]" aria-hidden="true" /> : null}
                  <span>{i + 1}</span>
                </div>
              );
            })}
          </div>
        ) : null}
        <textarea
          ref={textareaRef}
          name={name}
          rows={rows}
          required={required && !readOnly}
          readOnly={readOnly}
          placeholder={p.placeholder ? String(p.placeholder) : undefined}
          spellCheck={false}
          value={value}
          onScroll={showGutter ? handleScroll : undefined}
          onSelect={updateCaret}
          onClick={updateCaret}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !searchOpen || matches.length === 0) return;
            const ta = textareaRef.current;
            const cur = matches[matchIndex];
            if (!ta || !cur) return;
            if (ta.selectionStart === cur[0] && ta.selectionEnd === cur[1]) {
              e.preventDefault();
              goToMatch(matchIndex + (e.shiftKey ? -1 : 1));
            }
          }}
          onChange={(e) => {
            updateCaret();
            if (!form || readOnly) return;
            const next = e.target.value;
            form.setValue(name, next);
            applyValidation(next);
          }}
          className={`relative block w-full rounded-xl border px-3.5 py-2.5 font-mono text-xs leading-relaxed shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4 dark:placeholder:text-slate-500 ${stateClasses} ${textareaBg} ${showGutter ? 'pl-14' : ''}`}
        />
        {isJson && searchOpen ? (
          <div
            onMouseDown={(e) => {
              if (e.target !== searchInputRef.current) e.preventDefault();
            }}
            className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-lg border border-slate-300 bg-white/95 p-1 shadow-lg dark:border-slate-600 dark:bg-slate-800/95"
          >
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  goToMatch(matchIndex + (e.shiftKey ? -1 : 1));
                } else if (e.key === 'Escape') {
                  e.stopPropagation();
                  setSearchOpen(false);
                }
              }}
              placeholder="Buscar…"
              aria-label="Buscar en el JSON"
              className="w-36 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <FeedbackButton
              type="button"
              onClick={() => goToMatch(matchIndex - 1)}
              aria-label="Coincidencia anterior"
              className={searchNavButton}
            >
              <i className="fa-solid fa-chevron-up text-[10px]" aria-hidden="true" />
            </FeedbackButton>
            <FeedbackButton
              type="button"
              onClick={() => goToMatch(matchIndex + 1)}
              aria-label="Coincidencia siguiente"
              className={searchNavButton}
            >
              <i className="fa-solid fa-chevron-down text-[10px]" aria-hidden="true" />
            </FeedbackButton>
            <span className="w-10 text-center font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
              {query.trim() ? (matches.length ? `${matchIndex + 1}/${matches.length}` : '0/0') : '–'}
            </span>
            <FeedbackButton
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Cerrar búsqueda"
              className={searchNavButton}
            >
              <i className="fa-solid fa-xmark text-[10px]" aria-hidden="true" />
            </FeedbackButton>
          </div>
        ) : null}
      </div>
      {isJson || filePick ? (
        <div className="mt-1.5 flex items-center justify-end gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          {filePick ? (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file || !form) return;
                  void file.text().then((text) => {
                    const next = isJson ? reformatJson(text, true) ?? text : text;
                    form.setValue(name, next);
                    applyValidation(next);
                  });
                }}
              />
              <FeedbackButton
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Cargar archivo JSON"
                title="Cargar archivo JSON"
                className="flex items-center gap-1 rounded p-1 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <i className="fa-solid fa-folder-open" aria-hidden="true" />
                Cargar archivo
              </FeedbackButton>
            </>
          ) : null}
          {isJson ? (
            <FeedbackButton
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Buscar en el JSON"
              title="Buscar en el JSON (Enter: siguiente, Shift+Enter: anterior)"
              className={`rounded p-1 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${searchOpen ? 'text-blue-600 dark:text-blue-400' : ''}`}
            >
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </FeedbackButton>
          ) : null}
          {isJson ? (
            <span className="font-mono tabular-nums">
              Ln {caret.line}, Col {caret.col}
            </span>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          <i className="fa-solid fa-circle-xmark mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </label>
  );
}
