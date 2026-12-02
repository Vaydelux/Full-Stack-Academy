'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as z from 'zod';
import {
  Activity,
  CheckCircle2,
  Monitor,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Terminal,
  XCircle,
} from 'lucide-react';
import { AUTHORED_LESSONS } from '@/lib/academy/authored-content';
import { previewDiagnostic } from '@/lib/academy/runtime-boundaries.mjs';
import { useAcademy } from '@/lib/academy/store';

/* ------------------------------------------------------------------ */
/* Live Zod 4 Trust-Boundary Runner (Lesson 09.01.02)                  */
/* ------------------------------------------------------------------ */

const UserSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  age: z.number().int().min(0),
});

const ProductSchema = z.object({
  id: z.string().min(1),
  price: z.number().nonnegative(),
  tags: z.array(z.string()),
});

const ZOD_PRESETS: Record<string, { schema: 'user' | 'product'; label: string; json: string }> = {
  invalidAge: {
    schema: 'user',
    label: 'Invalid age ("twenty")',
    json: JSON.stringify({ name: 'Mika', email: 'mika@example.com', age: 'twenty' }, null, 2),
  },
  validUser: {
    schema: 'user',
    label: 'Valid user (age 20)',
    json: JSON.stringify({ name: 'Mika', email: 'mika@example.com', age: 20 }, null, 2),
  },
  negativeAge: {
    schema: 'user',
    label: 'Negative age (-4)',
    json: JSON.stringify({ name: 'Mika', email: 'mika@example.com', age: -4 }, null, 2),
  },
  validProduct: {
    schema: 'product',
    label: 'Valid ProductSchema',
    json: JSON.stringify({ id: 'prd_01', price: 49, tags: ['ts', 'zod'] }, null, 2),
  },
  invalidProduct: {
    schema: 'product',
    label: 'Invalid Product (neg price)',
    json: JSON.stringify({ id: '', price: -10, tags: ['ts'] }, null, 2),
  },
};

function ZodSandboxRunner() {
  const pushConsole = useAcademy((s) => s.pushConsole);
  const [schemaKind, setSchemaKind] = useState<'user' | 'product'>('user');
  const [payloadText, setPayloadText] = useState(ZOD_PRESETS.invalidAge.json);

  const evaluation = (() => {
    try {
      const parsedJson: unknown = JSON.parse(payloadText);
      const schema = schemaKind === 'user' ? UserSchema : ProductSchema;
      const res = schema.safeParse(parsedJson);
      if (res.success) {
        return { ok: true as const, data: res.data };
      }
      return {
        ok: false as const,
        issues: res.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`),
      };
    } catch (err) {
      return {
        ok: false as const,
        issues: [`JSON syntax error: ${err instanceof Error ? err.message : 'invalid JSON'}`],
      };
    }
  })();

  const logResult = () => {
    if (evaluation.ok) {
      pushConsole({
        level: 'info',
        text: `Zod safeParse OK -> ${JSON.stringify(evaluation.data)}`,
      });
    } else {
      pushConsole({
        level: 'warn',
        text: `Zod safeParse rejected -> ${evaluation.issues.join(' | ')}`,
      });
    }
  };

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/[0.11] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
          Live Zod 4 Runtime · In-Browser
        </span>
        <div className="liquid-glass-inset flex gap-1 rounded-full p-1">
          {(['user', 'product'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setSchemaKind(kind)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                schemaKind === kind
                  ? 'glass-accent-pill'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {kind === 'user' ? 'UserSchema' : 'ProductSchema'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {Object.entries(ZOD_PRESETS).map(([key, preset]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setSchemaKind(preset.schema);
              setPayloadText(preset.json);
            }}
            className="liquid-glass-pill cursor-pointer px-2.5 py-1 text-[10px] font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div>
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
          Untrusted JSON payload (unknown)
        </div>
        <textarea
          value={payloadText}
          onChange={(e) => setPayloadText(e.target.value)}
          rows={6}
          spellCheck={false}
          aria-label="JSON payload for Zod safeParse"
          className="liquid-glass-code w-full rounded-2xl p-3.5 font-mono text-xs text-slate-100 outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
      </div>

      <div
        className={`rounded-2xl border p-3.5 backdrop-blur-md ${
          evaluation.ok
            ? 'border-emerald-500/35 bg-emerald-500/[0.1] dark:border-emerald-400/30 dark:bg-emerald-400/[0.1]'
            : 'border-rose-500/35 bg-rose-500/[0.1] dark:border-rose-400/30 dark:bg-rose-400/[0.1]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold">
            {evaluation.ok ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                <span className="text-emerald-800 dark:text-emerald-300">
                  safeParse: success === true
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-rose-500" aria-hidden="true" />
                <span className="text-rose-800 dark:text-rose-300">
                  safeParse: success === false
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={logResult}
            className="liquid-glass-btn-secondary flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold"
          >
            <Terminal className="h-3 w-3" aria-hidden="true" />
            Log to console
          </button>
        </div>

        <pre className="mt-2.5 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-100">
          {evaluation.ok
            ? JSON.stringify(evaluation.data, null, 2)
            : evaluation.issues.join('\n')}
        </pre>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Conceptual Server/Client Simulator (Lesson 07.02.01)                */
/* ------------------------------------------------------------------ */

function RscBoundarySimulator() {
  const pushConsole = useAcademy((s) => s.pushConsole);
  const [count, setCount] = useState(0);
  const [query, setQuery] = useState('');
  const projects = [
    { id: 'prj_1', title: 'Orbit' },
    { id: 'prj_2', title: 'Atlas' },
    { id: 'prj_3', title: 'Nova' },
  ];
  const visible = projects.filter((p) =>
    p.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/[0.11] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/[0.12] dark:text-indigo-300">
          Conceptual Architecture Simulator
        </span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          Illustrative boundary — not a live Next.js server
        </span>
      </div>

      {/* Server box */}
      <div className="rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] p-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <span className="glass-accent-text font-mono text-[11px] font-bold">
            Server Component · app/projects/page.tsx
          </span>
          <span className="rounded-full bg-slate-900/[0.08] px-2 py-0.5 font-mono text-[9px] font-semibold text-slate-700 dark:bg-white/[0.1] dark:text-slate-200">
            Zero client JS
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          Reads project rows safely on the server, strips internal DB handles, and passes only serializable JSON props to Client Islands.
        </p>

        {/* Client Island */}
        <div className="liquid-glass-card mt-3.5 rounded-2xl border-emerald-500/35 p-3.5 dark:border-emerald-400/30">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              &apos;use client&apos; Island · ProjectList &amp; Counter
            </span>
            <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
              Hydrated in browser
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter serialized projects..."
              aria-label="Filter simulated projects"
              className="liquid-glass-input min-w-0 flex-1 rounded-xl px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                const next = count + 1;
                setCount(next);
                pushConsole({
                  level: 'info',
                  text: `Client island <Counter /> clicked -> count = ${next}`,
                });
              }}
              className="liquid-glass-btn-primary shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              Clicked {count} times
            </button>
          </div>

          <ul className="mt-3 space-y-1.5">
            {visible.map((p) => (
              <li
                key={p.id}
                className="liquid-glass-inset flex items-center justify-between rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200"
              >
                <span className="font-medium">{p.title}</span>
                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {p.id}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Conceptual IDOR / Authorization Simulator (Lesson 15.02.04)         */
/* ------------------------------------------------------------------ */

function IdorSimulator() {
  const pushConsole = useAcademy((s) => s.pushConsole);
  const [callerOrg, setCallerOrg] = useState<'org_alpha' | 'org_beta'>('org_alpha');
  const [targetId, setTargetId] = useState<'prj_a_101' | 'prj_b_202'>('prj_b_202');
  const [spoofBodyOrg, setSpoofBodyOrg] = useState(false);
  const [mode, setMode] = useState<'vulnerable' | 'scoped'>('vulnerable');

  const records = {
    prj_a_101: { id: 'prj_a_101', org: 'org_alpha', title: 'Alpha Launch Roadmap' },
    prj_b_202: { id: 'prj_b_202', org: 'org_beta', title: 'Beta Confidential M&A' },
  } as const;

  const target = records[targetId];
  const isCrossTenant = callerOrg !== target.org;
  const leaked = mode === 'vulnerable' && isCrossTenant;
  const allowed = !isCrossTenant;

  const testRequest = () => {
    const status =
      mode === 'vulnerable' ? '200 OK' : allowed ? '200 OK' : '404 Not Found';
    pushConsole({
      level: leaked ? 'error' : 'info',
      text: `[${mode.toUpperCase()}] Caller(${callerOrg}) -> GET /projects/${targetId}${
        spoofBodyOrg ? ` (spoofed body org=${target.org})` : ''
      } => ${status}${leaked ? ' [IDOR BREACH: foreign tenant data leaked]' : ''}`,
    });
  };

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/[0.11] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/[0.12] dark:text-indigo-300">
          Conceptual Security Simulator
        </span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          Illustrative policy trace — no live database
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="liquid-glass-card rounded-2xl p-3">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Verified JWT Principal
          </div>
          <div className="flex gap-1.5">
            {(['org_alpha', 'org_beta'] as const).map((org) => (
              <button
                key={org}
                type="button"
                onClick={() => setCallerOrg(org)}
                className={`flex-1 cursor-pointer rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                  callerOrg === org
                    ? 'glass-accent-pill'
                    : 'liquid-glass-pill text-slate-600 dark:text-slate-300'
                }`}
              >
                {org === 'org_alpha' ? 'User A (Alpha)' : 'User B (Beta)'}
              </button>
            ))}
          </div>
        </div>

        <div className="liquid-glass-card rounded-2xl p-3">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Requested Project ID
          </div>
          <div className="flex gap-1.5">
            {(['prj_a_101', 'prj_b_202'] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setTargetId(id)}
                className={`flex-1 cursor-pointer rounded-full border px-2.5 py-1.5 font-mono text-[10px] font-semibold transition-all ${
                  targetId === id
                    ? 'border-indigo-500/40 bg-indigo-500/[0.14] text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-400/[0.16] dark:text-indigo-200'
                    : 'border-slate-900/[0.08] bg-slate-900/[0.03] text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-300'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode(mode === 'vulnerable' ? 'scoped' : 'vulnerable')}
          className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
            mode === 'vulnerable'
              ? 'border-rose-500/35 bg-rose-500/[0.11] text-rose-700 dark:border-rose-400/35 dark:bg-rose-400/[0.12] dark:text-rose-300'
              : 'border-emerald-500/35 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
          }`}
        >
          Query mode:{' '}
          {mode === 'vulnerable'
            ? 'Vulnerable findUnique(id)'
            : 'Tenant-Scoped requireOrgAccess + findFirst'}
        </button>

        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={spoofBodyOrg}
            onChange={(e) => setSpoofBodyOrg(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-[var(--accent)]"
          />
          Spoof target orgId in body
        </label>

        <button
          type="button"
          onClick={testRequest}
          className="glass-accent-pill ml-auto cursor-pointer px-3 py-1.5 text-[11px] font-semibold transition-transform active:scale-95"
        >
          Log trace
        </button>
      </div>

      <div
        className={`rounded-2xl border p-3.5 backdrop-blur-md ${
          leaked
            ? 'border-rose-500/40 bg-rose-500/[0.1]'
            : allowed
              ? 'border-emerald-500/35 bg-emerald-500/[0.1]'
              : 'border-[var(--accent-soft-border)] bg-[var(--accent-soft)]'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-bold">
          {leaked ? (
            <>
              <ShieldAlert className="h-4 w-4 text-rose-500" aria-hidden="true" />
              <span className="text-rose-800 dark:text-rose-300">
                200 OK — IDOR Vulnerability: leaked {target.org} record to {callerOrg}
              </span>
            </>
          ) : allowed ? (
            <>
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <span className="text-emerald-800 dark:text-emerald-300">
                200 OK — Authorized same-tenant access
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span className="glass-accent-text">
                404 / 403 Denied — Cross-tenant access blocked server-side
              </span>
            </>
          )}
        </div>
        <pre className="mt-2.5 overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
          {leaked || allowed
            ? JSON.stringify(
                { id: target.id, organizationId: target.org, title: target.title },
                null,
                2
              )
            : JSON.stringify({ statusCode: 404, error: 'Project not found' }, null, 2)}
        </pre>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main PreviewPane                                                    */
/* ------------------------------------------------------------------ */

export default function PreviewPane() {
  const activeSampleId = useAcademy((s) => s.activeSampleId);
  const selectedLessonId = useAcademy((s) => s.selectedLessonId);
  const viewport = useAcademy((s) => s.viewport);
  const setViewport = useAcademy((s) => s.setViewport);
  const previewStatus = useAcademy((s) => s.previewStatus);
  const setPreviewStatus = useAcademy((s) => s.setPreviewStatus);
  const pushConsole = useAcademy((s) => s.pushConsole);
  const setRuntimeState = useAcademy((s) => s.setRuntimeState);
  const requestRun = useAcademy((s) => s.requestRun);
  const hookValues = useAcademy((s) => s.hookValues);
  const renderCount = useAcademy((s) => s.renderCount);
  const code = useAcademy((s) => s.code);
  const runToken = useAcademy((s) => s.runToken);

  const sample = AUTHORED_LESSONS[activeSampleId] ?? AUTHORED_LESSONS['06.01.01'];
  const isReactLive =
    Boolean(AUTHORED_LESSONS[selectedLessonId]) && sample.sandboxMode === 'react-live';

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const readyRef = useRef(false);
  const gotStatusRef = useRef(false);

  useEffect(() => {
    if (!isReactLive) {
      readyRef.current = false;
      gotStatusRef.current = false;
      setPreviewStatus('ready');
      return;
    }
    const onMessage = (e: MessageEvent) => {
      // An opaque-origin sandbox sends origin "null". A marker alone is not authentication.
      if (e.source !== iframeRef.current?.contentWindow || e.origin !== 'null') return;
      const d = previewDiagnostic(e.data);
      if (!d) return;
      if (d.type === 'READY') {
        readyRef.current = true;
        iframeRef.current?.contentWindow?.postMessage(
          { source: 'academy-parent', type: 'RUN', code: useAcademy.getState().code },
          '*'
        );
      } else if (d.type === 'STATUS') {
        gotStatusRef.current = true;
        if (d.status === 'ok') setPreviewStatus('ready');
        else setPreviewStatus('error', d.message);
      } else if (d.type === 'CONSOLE') {
        pushConsole({ level: d.level, text: d.text });
      } else if (d.type === 'STATE') {
        setRuntimeState(d.hooks, d.renders);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isReactLive, setPreviewStatus, pushConsole, setRuntimeState]);

  useEffect(() => {
    if (!isReactLive) return;
    gotStatusRef.current = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const attempt = () => {
      if (gotStatusRef.current) return;
      if (tries >= 15) {
        setPreviewStatus(
          'error',
          'Preview did not initialize. Reopen Practice or reload the page.'
        );
        return;
      }
      tries += 1;
      const currentCode = useAcademy.getState().code;
      iframeRef.current?.contentWindow?.postMessage(
        { source: 'academy-parent', type: 'RUN', code: currentCode },
        '*'
      );
      timer = setTimeout(attempt, 450);
    };
    timer = setTimeout(attempt, 250);
    return () => clearTimeout(timer);
  }, [isReactLive, setPreviewStatus]);

  useEffect(() => {
    if (!isReactLive || !gotStatusRef.current) return;
    const t = setTimeout(() => {
      iframeRef.current?.contentWindow?.postMessage(
        { source: 'academy-parent', type: 'RUN', code },
        '*'
      );
    }, 380);
    return () => clearTimeout(t);
  }, [isReactLive, code, runToken]);

  const reload = () => {
    requestRun();
    if (isReactLive && !readyRef.current && iframeRef.current) {
      iframeRef.current.src = '/preview.html';
    }
  };

  if (!AUTHORED_LESSONS[selectedLessonId]) {
    return (
      <section
        role="status"
        className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-6 text-center"
      >
        <div className="liquid-glass-inset grid h-12 w-12 place-items-center rounded-2xl">
          <Terminal className="h-6 w-6 text-slate-400" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Lab not published yet
        </h2>
        <p className="max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          This is a planned curriculum topic. A runnable preview will appear here only when its lesson and tests have been authored. Select an authored sample to practice now.
        </p>
      </section>
    );
  }

  const statusDot =
    previewStatus === 'ready'
      ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]'
      : previewStatus === 'error'
        ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.75)]'
        : 'bg-amber-400 animate-pulse';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Toolbar */}
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-slate-900/[0.08] bg-white/45 px-3 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${statusDot}`} aria-hidden="true" />
          <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
            {sample.sandboxMode === 'react-live'
              ? 'Live React JSX Sandbox'
              : sample.sandboxMode === 'zod-live'
                ? 'Live Zod 4 Validator'
                : sample.sandboxMode === 'rsc-sim'
                  ? 'RSC Boundary Simulator'
                  : 'AuthZ / IDOR Simulator'}
          </span>
        </div>

        {isReactLive && (
          <div className="liquid-glass-inset ml-1.5 flex items-center gap-0.5 rounded-full p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-pressed={viewport === 'desktop'}
              className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all ${
                viewport === 'desktop'
                  ? 'glass-accent-pill'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Monitor className="h-3 w-3" aria-hidden="true" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-pressed={viewport === 'mobile'}
              className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all ${
                viewport === 'mobile'
                  ? 'glass-accent-pill'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Smartphone className="h-3 w-3" aria-hidden="true" />
              Mobile
            </button>
          </div>
        )}

        <div className="ml-auto flex items-center gap-1.5">
          {isReactLive && (
            <span className="liquid-glass-inset hidden items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-600 sm:flex dark:text-slate-300">
              <Activity className="h-3 w-3 text-emerald-500" aria-hidden="true" />
              {renderCount} renders{' '}
              {hookValues.length > 0 ? `· state=${JSON.stringify(hookValues[0])}` : ''}
            </span>
          )}
          {isReactLive && (
            <button
              type="button"
              onClick={reload}
              title="Re-run JSX sandbox"
              aria-label="Re-run JSX sandbox"
              className="liquid-glass-pill flex h-7 w-7 cursor-pointer items-center justify-center text-slate-600 hover:text-[var(--accent)] dark:text-slate-300"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Stage */}
      <div className="relative min-h-0 flex-1 overflow-auto bg-white/30 dark:bg-[#080c17]/65">
        {sample.sandboxMode === 'react-live' && (
          <div className="h-full p-3">
            <AnimatePresence mode="wait">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className={
                  viewport === 'mobile'
                    ? 'mx-auto h-full w-[380px] max-w-full overflow-hidden rounded-[2rem] border-2 border-slate-900/15 shadow-xl ring-4 ring-white/30 dark:border-white/15 dark:ring-white/[0.04]'
                    : 'h-full w-full overflow-hidden rounded-2xl border border-slate-900/10 shadow-md dark:border-white/10'
                }
              >
                <iframe
                  ref={iframeRef}
                  src="/preview.html"
                  title="Live React JSX Sandbox"
                  sandbox="allow-scripts"
                  className="h-full w-full border-0 bg-[#0b0f1b]"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {sample.sandboxMode === 'zod-live' && <ZodSandboxRunner />}
        {sample.sandboxMode === 'rsc-sim' && <RscBoundarySimulator />}
        {sample.sandboxMode === 'idor-sim' && <IdorSimulator />}
      </div>
    </div>
  );
}
