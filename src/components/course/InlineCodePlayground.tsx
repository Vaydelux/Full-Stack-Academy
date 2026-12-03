'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Hash,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { CopyCodeButton } from './CopyCodeButton';
import { useAcademyUI } from '@/lib/academy/ui-store';

export type PlaygroundLanguage =
  | 'html'
  | 'css'
  | 'js'
  | 'javascript'
  | 'ts'
  | 'typescript'
  | 'jsx'
  | 'tsx'
  | 'json'
  | 'sql'
  | 'bash'
  | 'powershell'
  | 'yaml'
  | 'text';

const MAX_CODE_LENGTH = 65536;

interface ConsoleEntry {
  level: 'log' | 'info' | 'warn' | 'error' | 'result';
  text: string;
}

const LANG_LABELS: Record<PlaygroundLanguage, string> = {
  html: 'HTML',
  css: 'CSS',
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  jsx: 'JSX',
  tsx: 'TSX',
  json: 'JSON',
  sql: 'SQL',
  bash: 'Shell',
  powershell: 'PowerShell',
  yaml: 'YAML',
  text: 'Code',
};

function normalizeLanguage(raw?: string): PlaygroundLanguage | null {
  if (!raw) return null;
  const cleaned = raw
    .toLowerCase()
    .replace(/^language-/, '')
    .replace(/^code example\s*[·:-]\s*/i, '')
    .trim();
  const aliasMap: Record<string, PlaygroundLanguage> = {
    html: 'html',
    htm: 'html',
    css: 'css',
    scss: 'css',
    js: 'js',
    mjs: 'js',
    cjs: 'js',
    javascript: 'javascript',
    ts: 'ts',
    mts: 'ts',
    cts: 'ts',
    typescript: 'typescript',
    jsx: 'jsx',
    tsx: 'tsx',
    json: 'json',
    jsonc: 'json',
    sql: 'sql',
    psql: 'sql',
    sh: 'bash',
    bash: 'bash',
    zsh: 'bash',
    shell: 'bash',
    ps1: 'powershell',
    powershell: 'powershell',
    pwsh: 'powershell',
    yml: 'yaml',
    yaml: 'yaml',
    txt: 'text',
    text: 'text',
    plaintext: 'text',
  };
  return aliasMap[cleaned] ?? null;
}

function detectLanguage(code: string, file?: string, language?: string): PlaygroundLanguage {
  const explicit = normalizeLanguage(language);
  if (explicit) return explicit;

  if (file) {
    const fileMatch = file.match(/\.([a-z0-9]+)$/i);
    if (fileMatch) {
      const fromExt = normalizeLanguage(fileMatch[1]);
      if (fromExt) return fromExt;
    }
    const labelMatch = file.match(/code example\s*[·:-]\s*([a-z0-9]+)/i);
    if (labelMatch) {
      const fromLabel = normalizeLanguage(labelMatch[1]);
      if (fromLabel) return fromLabel;
    }
  }

  const trimmed = code.trim();
  if (!trimmed) return 'text';
  if (/^<!doctype html|^<html\b|^<(div|main|section|article|form|header|button|nav|ul|table|style)\b/i.test(trimmed)) {
    return 'html';
  }
  if (/^\{[\s\S]*\}$|^\[[\s\S]*\]$/.test(trimmed)) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // Not valid JSON; keep checking heuristics.
    }
  }
  if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE|ALTER TABLE|WITH|EXPLAIN)\b/im.test(trimmed)) {
    return 'sql';
  }
  if (/^\s*\$env:|Remove-Item\s+Env:/m.test(trimmed)) {
    return 'powershell';
  }
  if (/^\s*(npm |npx |git |node |docker |curl |mkdir |cd |export )/m.test(trimmed)) {
    return 'bash';
  }
  if (/(^|\n)\s*[.#@a-zA-Z0-9_-]+\s*\{[^}]*:\s*[^;]+;/m.test(trimmed) && !/\bfunction\b|\bconst\b|\blet\b/.test(trimmed)) {
    return 'css';
  }
  if (/:\s*(string|number|boolean|unknown|void|Promise<|Record<)|\binterface\s+\w+|\btype\s+\w+\s*=/.test(trimmed)) {
    return /<\w+[\s>]/.test(trimmed) ? 'tsx' : 'ts';
  }
  if (/\b(const|let|var|function|async|await|console\.|return|class)\b/.test(trimmed)) {
    return 'js';
  }
  return 'text';
}

function isRunnableLanguage(lang: PlaygroundLanguage): boolean {
  return (
    lang === 'html' ||
    lang === 'css' ||
    lang === 'js' ||
    lang === 'javascript' ||
    lang === 'ts' ||
    lang === 'typescript' ||
    lang === 'json'
  );
}

function isVisualLanguage(lang: PlaygroundLanguage): boolean {
  return lang === 'html' || lang === 'css';
}

function looksLikeServerSnippet(code: string): boolean {
  return /\b(createServer|require\(|from\s+['"]node:|from\s+['"]@nestjs|from\s+['"]pg['"]|from\s+['"]prisma|process\.env|fs\.readFile|http\.createServer)\b/.test(
    code
  );
}

/**
 * Lightweight best-effort TypeScript syntax stripper for browser-runnable teaching snippets.
 * Never claims to be a full TS compiler; handles common type annotations, interfaces, and `as` casts.
 */
function stripLightweightTypeScript(source: string): string {
  let out = source;
  // Remove single-line and multi-line interface / type alias blocks
  out = out.replace(/^\s*(?:export\s+)?interface\s+\w+(?:<[^>]+>)?(?:\s+extends\s+[^{]+)?\s*\{[\s\S]*?\n\}/gm, '');
  out = out.replace(/^\s*(?:export\s+)?type\s+\w+(?:<[^>]+>)?\s*=\s*[^;]+;/gm, '');
  // Remove import type statements
  out = out.replace(/^\s*import\s+type\s+[\s\S]*?;\s*$/gm, '');
  // Remove export keywords at statement starts so snippets can run in function scope
  out = out.replace(/^\s*export\s+(default\s+)?/gm, '');
  // Remove `as const` and simple `as Type` assertions
  out = out.replace(/\s+as\s+const\b/g, '');
  out = out.replace(/\s+as\s+[A-Z]\w*(?:<[^>]+>)?(?:\[\])?/g, '');
  // Remove simple variable & parameter type annotations (`const x: string = ...`, `(a: number, b?: string): boolean =>`)
  out = out.replace(
    /(\b(?:const|let|var)\s+\w+)\s*:\s*[A-Za-z0-9_<>,\s|&[\]?.'"]+?(?=\s*=)/g,
    '$1'
  );
  out = out.replace(
    /([,(]\s*\w+)\??\s*:\s*(?:readonly\s+)?[A-Za-z0-9_<>,\s|&[\].'"\]]+?(?=\s*[,)=])/g,
    '$1'
  );
  // Remove function return types `): ReturnType {` or `): ReturnType =>`
  out = out.replace(/\)\s*:\s*[A-Za-z0-9_<>,\s|&[\].'"\]]+?(?=\s*(?:\{|=>))/g, ')');
  return out;
}

function buildConsoleBridgeScript(runId: string): string {
  return `<script>
(function(){
  var RUN_ID = ${JSON.stringify(runId)};
  function fmt(v){
    if(v === undefined) return 'undefined';
    if(v === null) return 'null';
    if(typeof v === 'string') return v;
    if(v instanceof Error) return v.name + ': ' + v.message;
    try { return JSON.stringify(v, null, 2); } catch(_) { return String(v); }
  }
  function send(level, args){
    try {
      parent.postMessage({
        source: 'academy-inline-sandbox',
        runId: RUN_ID,
        kind: 'log',
        level: level,
        text: Array.prototype.map.call(args, fmt).join(' ')
      }, '*');
    } catch(_){}
  }
  ['log','info','warn','error'].forEach(function(fn){
    var orig = console[fn];
    console[fn] = function(){
      send(fn, arguments);
      if(orig) try { orig.apply(console, arguments); } catch(_){}
    };
  });
  window.addEventListener('error', function(ev){
    send('error', [ev.message || 'Runtime error']);
  });
  window.addEventListener('unhandledrejection', function(ev){
    send('error', ['Unhandled rejection: ' + fmt(ev.reason)]);
  });
})();
<\\/script>`;
}

function buildHtmlPreviewDoc(code: string, runId: string, dark: boolean): string {
  const bridge = buildConsoleBridgeScript(runId).replace(/<\\\\/script>/g, '</script>');
  const baseStyle = `<style>
    :root { color-scheme: ${dark ? 'dark' : 'light'}; }
    body {
      margin: 0;
      padding: 16px;
      font-family: ui-sans-serif, system-ui, -apple-system, 'SF Pro Display', 'Segoe UI', sans-serif;
      font-size: 14px;
      line-height: 1.6;
      background: ${dark ? '#0f172a' : '#f8fafc'};
      color: ${dark ? '#f1f5f9' : '#0f172a'};
    }
    button {
      font: inherit;
      padding: 6px 12px;
      border-radius: 8px;
      border: 1px solid ${dark ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.18)'};
      background: ${dark ? 'rgba(255,255,255,0.1)' : '#ffffff'};
      color: inherit;
      cursor: pointer;
    }
  </style>`;

  if (/<html[\s>]|<!doctype/i.test(code)) {
    if (/<head[^>]*>/i.test(code)) {
      return code.replace(/<head[^>]*>/i, (m) => `${m}\n${bridge}`);
    }
    return `${bridge}\n${code}`;
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${baseStyle}${bridge}</head><body>${code}</body></html>`;
}

function buildCssPreviewDoc(cssCode: string, runId: string, dark: boolean): string {
  const bridge = buildConsoleBridgeScript(runId).replace(/<\\\\/script>/g, '</script>');
  const safeCss = cssCode.replace(/<\\/style/gi, '<\\\\/style');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">${bridge}
<style>
  :root { color-scheme: ${dark ? 'dark' : 'light'}; }
  body {
    margin: 0;
    padding: 16px;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    background: ${dark ? '#0b1120' : '#f1f5f9'};
    color: ${dark ? '#f1f5f9' : '#0f172a'};
  }
  .demo-wrap { display: grid; gap: 12px; }
  .demo-card {
    padding: 14px;
    border-radius: 14px;
    border: 1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)'};
    background: ${dark ? 'rgba(255,255,255,0.05)' : '#ffffff'};
  }
  .demo-grid, .container, .grid, .flex { display: flex; gap: 10px; flex-wrap: wrap; }
  .item, .box, .card {
    padding: 10px 14px;
    border-radius: 10px;
    background: ${dark ? 'rgba(56,189,248,0.16)' : 'rgba(0,102,204,0.1)'};
    border: 1px solid ${dark ? 'rgba(56,189,248,0.35)' : 'rgba(0,102,204,0.25)'};
    font-weight: 600;
    font-size: 13px;
  }
</style>
<style>${safeCss}</style>
</head><body>
  <div class="demo-wrap">
    <div class="demo-card container grid flex">
      <div class="item box card">Card A</div>
      <div class="item box card">Card B</div>
      <div class="item box card">Card C</div>
    </div>
    <p style="margin:0;font-size:12px;opacity:.72">Live CSS applied to sample elements (.container, .grid, .flex, .card, .item, .box, body).</p>
  </div>
</body></html>`;
}

const JS_RUNNER_SRCDOC = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"></head><body>
<script>
(function(){
  function fmt(v){
    if(v === undefined) return 'undefined';
    if(v === null) return 'null';
    if(typeof v === 'string') return v;
    if(v instanceof Error) return v.name + ': ' + v.message;
    try { return JSON.stringify(v, null, 2); } catch(_) { return String(v); }
  }
  window.addEventListener('message', async function(e){
    if(e.source !== parent) return;
    var d = e.data;
    if(!d || d.source !== 'academy-inline-host' || typeof d.code !== 'string') return;
    if(d.code.length > 65536){
      parent.postMessage({ source: 'academy-inline-sandbox', runId: d.runId, kind: 'done', error: 'Code exceeds 65,536-character safety limit.' }, '*');
      return;
    }
    var logs = [];
    var sendLog = function(level, args){
      logs.push({ level: level, text: Array.prototype.map.call(args, fmt).join(' ') });
    };
    var fakeConsole = {
      log: function(){ sendLog('log', arguments); },
      info: function(){ sendLog('info', arguments); },
      warn: function(){ sendLog('warn', arguments); },
      error: function(){ sendLog('error', arguments); }
    };
    try {
      if(d.mode === 'json'){
        var parsed = JSON.parse(d.code);
        logs.push({ level: 'result', text: 'Valid JSON (' + (Array.isArray(parsed) ? parsed.length + ' items' : typeof parsed === 'object' && parsed ? Object.keys(parsed).length + ' keys' : typeof parsed) + ')' });
        logs.push({ level: 'log', text: JSON.stringify(parsed, null, 2) });
        parent.postMessage({ source: 'academy-inline-sandbox', runId: d.runId, kind: 'done', logs: logs }, '*');
        return;
      }
      var AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      var fn = new AsyncFunction('console', d.code);
      var out = await fn(fakeConsole);
      if(out !== undefined){
        logs.push({ level: 'result', text: '↳ ' + fmt(out) });
      }
      parent.postMessage({ source: 'academy-inline-sandbox', runId: d.runId, kind: 'done', logs: logs }, '*');
    } catch(err){
      var msg = err && err.message ? (err.name + ': ' + err.message) : String(err);
      parent.postMessage({ source: 'academy-inline-sandbox', runId: d.runId, kind: 'done', logs: logs, error: msg }, '*');
    }
  });
  parent.postMessage({ source: 'academy-inline-sandbox', kind: 'ready' }, '*');
})();
</script>
</body></html>`;

export function InlineCodePlayground({
  code,
  file,
  language,
}: {
  code: string;
  file?: string;
  language?: string;
}) {
  const cleanCode = useMemo(() => code.replace(/\n$/, ''), [code]);
  const detectedLang = useMemo(
    () => detectLanguage(cleanCode, file, language),
    [cleanCode, file, language]
  );
  const runnable = isRunnableLanguage(detectedLang);
  const visual = isVisualLanguage(detectedLang);
  const serverHint = useMemo(() => looksLikeServerSnippet(cleanCode), [cleanCode]);
  const resolvedTheme = useAcademyUI((s) => s.resolvedTheme);

  const [showLineNumbers, setShowLineNumbers] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(cleanCode);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<string>('');
  const [runCounter, setRunCounter] = useState(0);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const activeRunIdRef = useRef<string>('');
  const hasRecordedRunRef = useRef(false);
  const runnerReadyRef = useRef(false);
  const pendingPostRef = useRef<{ runId: string; code: string; mode: 'js' | 'json' } | null>(null);

  const lines = useMemo(() => cleanCode.split('\n'), [cleanCode]);

  const executeCode = useCallback(
    (sourceToRun: string) => {
      if (sourceToRun.length > MAX_CODE_LENGTH) {
        setErrorMsg('Code exceeds the 65,536-character safety limit.');
        setRunning(false);
        return;
      }

      const nextRunId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      activeRunIdRef.current = nextRunId;
      setLogs([]);
      setErrorMsg(null);
      setRunning(true);
      setRunCounter((c) => c + 1);

      if (!hasRecordedRunRef.current) {
        hasRecordedRunRef.current = true;
        useAcademyUI.getState().recordStudyAction('Ran live code');
      }

      if (visual) {
        const doc =
          detectedLang === 'css'
            ? buildCssPreviewDoc(sourceToRun, nextRunId, resolvedTheme === 'dark')
            : buildHtmlPreviewDoc(sourceToRun, nextRunId, resolvedTheme === 'dark');
        setPreviewDoc(doc);
        setRunning(false);
        return;
      }

      const mode: 'js' | 'json' = detectedLang === 'json' ? 'json' : 'js';
      const preparedCode =
        detectedLang === 'ts' || detectedLang === 'typescript'
          ? stripLightweightTypeScript(sourceToRun)
          : sourceToRun.replace(/^\s*export\s+(default\s+)?/gm, '');

      const payload = { runId: nextRunId, code: preparedCode, mode };
      if (runnerReadyRef.current && iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          { source: 'academy-inline-host', ...payload },
          '*'
        );
      } else {
        pendingPostRef.current = payload;
      }
    },
    [detectedLang, resolvedTheme, visual]
  );

  useEffect(() => {
    if (!expanded) return;
    function onMessage(e: MessageEvent) {
      if (e.source !== iframeRef.current?.contentWindow || e.origin !== 'null') {
        return;
      }
      const data = e.data;
      if (!data || typeof data !== 'object' || data.source !== 'academy-inline-sandbox') {
        return;
      }
      if (data.kind === 'ready') {
        runnerReadyRef.current = true;
        if (pendingPostRef.current && iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            { source: 'academy-inline-host', ...pendingPostRef.current },
            '*'
          );
          pendingPostRef.current = null;
        }
        return;
      }
      if (data.runId !== activeRunIdRef.current) return;

      if (data.kind === 'log') {
        const level =
          data.level === 'warn' || data.level === 'error' || data.level === 'info' || data.level === 'result'
            ? data.level
            : 'log';
        setLogs((prev) => [...prev.slice(-49), { level, text: String(data.text ?? '') }]);
        return;
      }

      if (data.kind === 'done') {
        if (Array.isArray(data.logs)) {
          setLogs(
            data.logs.slice(0, 50).map((entry: { level?: string; text?: unknown }) => ({
              level:
                entry.level === 'warn' ||
                entry.level === 'error' ||
                entry.level === 'info' ||
                entry.level === 'result'
                  ? entry.level
                  : 'log',
              text: String(entry.text ?? ''),
            }))
          );
        }
        if (typeof data.error === 'string' && data.error) {
          setErrorMsg(data.error);
        }
        setRunning(false);
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [expanded]);

  function handleTogglePlayground() {
    if (!expanded) {
      runnerReadyRef.current = false;
      setExpanded(true);
      setTimeout(() => executeCode(draft), 40);
    } else {
      setExpanded(false);
      runnerReadyRef.current = false;
    }
  }

  function handleReset() {
    setDraft(cleanCode);
    executeCode(cleanCode);
  }

  const label = LANG_LABELS[detectedLang];

  return (
    <figure className="liquid-glass-code my-5 min-w-0 max-w-full overflow-hidden rounded-[14px] text-slate-100">
      <figcaption className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 text-xs">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-200">
            <Code2 size={12} aria-hidden="true" className="text-[var(--accent)]" />
            {label}
          </span>
          {file ? (
            <span className="min-w-0 break-all font-mono text-[11px] text-slate-300">
              {file}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowLineNumbers((v) => !v)}
            aria-pressed={showLineNumbers}
            title={showLineNumbers ? 'Hide line numbers' : 'Show line numbers'}
            className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              showLineNumbers
                ? 'border-white/30 bg-white/15 text-white'
                : 'border-white/15 bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Hash size={12} aria-hidden="true" />
            <span className="hidden sm:inline">Lines</span>
          </button>

          {runnable && (
            <button
              type="button"
              onClick={handleTogglePlayground}
              aria-expanded={expanded}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all active:scale-[0.97] ${
                expanded
                  ? 'border-emerald-400/40 bg-emerald-400/20 text-emerald-200'
                  : 'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-white hover:brightness-110'
              }`}
            >
              <Sparkles size={12} aria-hidden="true" />
              <span>{expanded ? 'Close Live Playground' : 'Try & Edit Live'}</span>
              {expanded ? (
                <ChevronUp size={12} aria-hidden="true" />
              ) : (
                <ChevronDown size={12} aria-hidden="true" />
              )}
            </button>
          )}

          <CopyCodeButton code={expanded ? draft : cleanCode} />
        </div>
      </figcaption>

      {!expanded ? (
        <div
          role="group"
          tabIndex={0}
          aria-label={file ? `Code: ${file}` : `${label} code example`}
          data-code-scroll
          className="max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
        >
          <pre className="p-4 font-mono text-xs leading-6 sm:text-[13px]">
            <code>
              {showLineNumbers
                ? lines.map((line, i) => (
                    <span key={i} className="block">
                      <span
                        aria-hidden="true"
                        className="mr-4 inline-block w-7 select-none text-right text-[11px] text-slate-500"
                      >
                        {i + 1}
                      </span>
                      {line}
                    </span>
                  ))
                : cleanCode}
            </code>
          </pre>
        </div>
      ) : (
        <div className="grid min-w-0 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Interactive Editor Pane */}
          <div className="flex min-w-0 flex-col bg-black/25">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 text-[11px] text-slate-300">
              <span className="font-semibold text-slate-200">Live editor</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-7 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/12"
                >
                  <RotateCcw size={11} aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => executeCode(draft)}
                  className="liquid-glass-btn-primary inline-flex min-h-7 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold"
                >
                  <Play size={11} aria-hidden="true" />
                  Run
                </button>
              </div>
            </div>
            <textarea
              aria-label={`Edit ${label} code`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              spellCheck={false}
              rows={Math.min(18, Math.max(6, draft.split('\n').length + 1))}
              maxLength={MAX_CODE_LENGTH}
              className="nl-code-caret w-full min-w-0 flex-1 resize-y bg-transparent p-3.5 font-mono text-xs leading-6 text-slate-100 focus:outline-none sm:text-[13px]"
            />
          </div>

          {/* Live Output / Preview Pane */}
          <div className="flex min-w-0 flex-col bg-black/35">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                {visual ? (
                  <>
                    <Eye size={12} aria-hidden="true" className="text-emerald-400" />
                    Sandboxed Preview
                  </>
                ) : (
                  <>
                    <Terminal size={12} aria-hidden="true" className="text-emerald-400" />
                    Sandboxed Console
                  </>
                )}
              </span>
              <span className="text-[10px] text-slate-400">
                {running ? 'Running…' : `Run #${runCounter} · opaque iframe`}
              </span>
            </div>

            {visual ? (
              <div className="flex flex-1 flex-col">
                <iframe
                  key={runCounter}
                  ref={iframeRef}
                  sandbox="allow-scripts"
                  title="Interactive code playground"
                  srcDoc={previewDoc}
                  className="min-h-[190px] w-full flex-1 border-0 bg-white dark:bg-slate-950"
                />
                {logs.length > 0 && (
                  <div className="border-t border-white/10 bg-black/40 p-2.5 font-mono text-[11px] space-y-1 max-h-32 overflow-y-auto">
                    {logs.map((entry, idx) => (
                      <div
                        key={idx}
                        className={
                          entry.level === 'error'
                            ? 'text-rose-300'
                            : entry.level === 'warn'
                              ? 'text-amber-300'
                              : 'text-slate-200'
                        }
                      >
                        {entry.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col p-3.5">
                <iframe
                  ref={iframeRef}
                  sandbox="allow-scripts"
                  title="Interactive code playground"
                  srcDoc={JS_RUNNER_SRCDOC}
                  className="hidden"
                />
                {serverHint && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-2.5 text-[11px] leading-5 text-amber-200">
                    <AlertTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span>
                      This snippet uses server/Node APIs (e.g. <code>createServer</code>, <code>fs</code>, or framework imports). You can edit it here, or run it in your local Node.js terminal for full runtime behavior.
                    </span>
                  </div>
                )}

                {errorMsg ? (
                  <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 font-mono text-xs leading-5 text-rose-200">
                    <p className="font-semibold text-rose-300">Execution note</p>
                    <p className="mt-1 whitespace-pre-wrap break-words">{errorMsg}</p>
                    {serverHint && (
                      <p className="mt-2 font-sans text-[11px] text-slate-300">
                        Tip: browser sandboxes don&apos;t expose Node server modules. Try logging helper values or test pure functions directly here!
                      </p>
                    )}
                  </div>
                ) : logs.length === 0 && !running ? (
                  <p className="font-mono text-xs text-slate-400">
                    Executed cleanly with no console output. Add a <code>console.log(...)</code> or <code>return ...</code> statement and press Run.
                  </p>
                ) : (
                  <ul className="space-y-1.5 font-mono text-xs leading-5">
                    {logs.map((entry, idx) => (
                      <li
                        key={idx}
                        className={`rounded-lg px-2.5 py-1.5 whitespace-pre-wrap break-words ${
                          entry.level === 'error'
                            ? 'bg-rose-500/15 text-rose-200 border border-rose-400/25'
                            : entry.level === 'warn'
                              ? 'bg-amber-500/15 text-amber-200 border border-amber-400/25'
                              : entry.level === 'result'
                                ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/25'
                                : 'bg-white/[0.05] text-slate-100'
                        }`}
                      >
                        {entry.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
