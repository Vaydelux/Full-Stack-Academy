'use client';

import { useCallback, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Palette,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useAcademyUI } from '@/lib/academy/ui-store';

type LabActionTrigger = () => void;

/* ------------------------------------------------------------------ */
/* 1. Tracks 00, 01: Web Request & Trust-Boundary Simulator           */
/* ------------------------------------------------------------------ */
function TrustBoundaryLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [scenario, setScenario] = useState<'dom' | 'safe' | 'leak'>('safe');

  const select = (next: 'dom' | 'safe' | 'leak') => {
    setScenario(next);
    onInteract();
  };

  const wirePayload =
    scenario === 'dom'
      ? 'No network request — local browser DOM mutation only (0 bytes over wire).'
      : scenario === 'safe'
        ? 'HTTP/1.1 200 OK · Content-Type: application/json\n{ "ready": true, "role": "viewer" }'
        : 'HTTP/1.1 200 OK · Content-Type: application/json\n{ "ready": true, "dbPassword": "prod-secret-value" }  // LEAKED!';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['dom', 'Local DOM Update'],
            ['safe', 'Safe Status API'],
            ['leak', 'Leaked Secret Field'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => select(key)}
            aria-pressed={scenario === key}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              scenario === key
                ? key === 'leak'
                  ? 'border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'glass-accent-pill'
                : 'liquid-glass-pill text-slate-700 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
          <p className="font-bold text-slate-900 dark:text-slate-100">Browser (Untrusted)</p>
          <p className="mt-1.5 leading-5 text-slate-600 dark:text-slate-300">
            {scenario === 'dom'
              ? 'Updates heading text via DOM event listener. Never leaves the client tab.'
              : scenario === 'safe'
                ? 'Sees only { ready: true }. DevTools Network tab cannot read server env.'
                : 'Even if hidden with CSS display:none, DevTools Network exposes dbPassword!'}
          </p>
        </div>

        <div
          className={`rounded-2xl border p-3.5 font-mono text-[11px] leading-5 ${
            scenario === 'leak'
              ? 'border-rose-500/40 bg-rose-500/[0.09] text-rose-900 dark:text-rose-200'
              : scenario === 'safe'
                ? 'border-emerald-500/35 bg-emerald-500/[0.08] text-emerald-900 dark:text-emerald-200'
                : 'border-slate-900/10 bg-white/50 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'
          }`}
        >
          <p className="font-sans text-xs font-bold">Network Wire (DevTools)</p>
          <pre className="mt-1.5 whitespace-pre-wrap break-words">{wirePayload}</pre>
        </div>

        <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
          <p className="font-bold text-slate-900 dark:text-slate-100">Server Memory (Trusted)</p>
          <p className="mt-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            PRIVATE_SECRET = &quot;server-only&quot;
          </p>
          <p className="mt-1.5 text-[11px] font-semibold">
            {scenario === 'leak' ? (
              <span className="text-rose-600 dark:text-rose-400">Boundary broken — serialize allowlisted fields only.</span>
            ) : (
              <span className="text-emerald-700 dark:text-emerald-400">Trust boundary intact.</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Tracks 02, 08: CSS Layout & Liquid Glass Contrast Tuner         */
/* ------------------------------------------------------------------ */
function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

function CssContrastLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [layout, setLayout] = useState<'flex' | 'grid'>('flex');
  const [justify, setJustify] = useState<'flex-start' | 'center' | 'space-between'>('space-between');
  const [gap, setGap] = useState(12);
  const [glassOpacity, setGlassOpacity] = useState(72);
  const [darkBackdrop, setDarkBackdrop] = useState(false);

  // Approximate effective composited background luminance for WCAG readout
  const baseBg: [number, number, number] = darkBackdrop ? [12, 18, 34] : [224, 236, 250];
  const glassRgb: [number, number, number] = darkBackdrop ? [22, 28, 44] : [255, 255, 255];
  const alpha = glassOpacity / 100;
  const blendedBg: [number, number, number] = [
    Math.round(glassRgb[0] * alpha + baseBg[0] * (1 - alpha)),
    Math.round(glassRgb[1] * alpha + baseBg[1] * (1 - alpha)),
    Math.round(glassRgb[2] * alpha + baseBg[2] * (1 - alpha)),
  ];
  const fgRgb: [number, number, number] = darkBackdrop ? [241, 245, 249] : [15, 23, 42];
  const ratio = contrastRatio(fgRgb, blendedBg);
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'Fail';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            setLayout((l) => (l === 'flex' ? 'grid' : 'flex'));
            onInteract();
          }}
          className="glass-accent-pill px-3 py-1 font-semibold"
        >
          Display: {layout === 'flex' ? 'flex' : 'grid (3 cols)'}
        </button>
        {(['flex-start', 'center', 'space-between'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => {
              setJustify(mode);
              onInteract();
            }}
            className={`rounded-full px-2.5 py-1 font-medium ${
              justify === mode ? 'glass-accent-pill' : 'liquid-glass-pill text-slate-700 dark:text-slate-300'
            }`}
          >
            {mode}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setDarkBackdrop((d) => !d);
            onInteract();
          }}
          className="liquid-glass-pill px-3 py-1 font-medium text-slate-700 dark:text-slate-200"
        >
          Backdrop: {darkBackdrop ? 'Dark' : 'Light'}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Gap: <span className="font-mono">{gap}px</span>
          <input
            type="range"
            min={4}
            max={28}
            value={gap}
            onChange={(e) => {
              setGap(Number(e.target.value));
              onInteract();
            }}
            className="mt-1 block w-full accent-[var(--accent)]"
          />
        </label>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Glass opacity: <span className="font-mono">{glassOpacity}%</span>
          <input
            type="range"
            min={20}
            max={95}
            value={glassOpacity}
            onChange={(e) => {
              setGlassOpacity(Number(e.target.value));
              onInteract();
            }}
            className="mt-1 block w-full accent-[var(--accent)]"
          />
        </label>
      </div>

      <div
        className="rounded-2xl p-4 transition-colors"
        style={{
          background: darkBackdrop
            ? 'linear-gradient(135deg, #0b1437 0%, #1d4ed8 55%, #0f766e 100%)'
            : 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 55%, #ffedd5 100%)',
        }}
      >
        <div
          className="rounded-2xl border p-4 backdrop-blur-xl transition-all"
          style={{
            backgroundColor: darkBackdrop
              ? `rgba(22, 28, 44, ${alpha})`
              : `rgba(255, 255, 255, ${alpha})`,
            borderColor: darkBackdrop ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)',
            color: darkBackdrop ? '#f1f5f9' : '#0f172a',
          }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold">Live Glass Container</span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                grade === 'Fail'
                  ? 'bg-rose-500/20 text-rose-700 dark:text-rose-200'
                  : 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
              }`}
            >
              WCAG {ratio.toFixed(1)}:1 · {grade}
            </span>
          </div>
          <div
            style={{
              display: layout,
              gridTemplateColumns: layout === 'grid' ? 'repeat(3, minmax(0, 1fr))' : undefined,
              justifyContent: justify,
              gap: `${gap}px`,
              flexWrap: 'wrap',
            }}
          >
            {['Item 1', 'Item 2', 'Item 3'].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-current/15 bg-current/[0.06] px-3 py-2 text-center text-xs font-semibold"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Tracks 03, 04: JS Event Loop & Microtask Queue Stepper          */
/* ------------------------------------------------------------------ */
interface LoopFrame {
  label: string;
  callStack: string[];
  webApis: string[];
  microtasks: string[];
  macrotasks: string[];
  consoleOut: string[];
}

const EVENT_LOOP_FRAMES: LoopFrame[] = [
  {
    label: 'Initial script loaded',
    callStack: ['main()'],
    webApis: [],
    microtasks: [],
    macrotasks: [],
    consoleOut: [],
  },
  {
    label: '1. console.log("sync start") executes synchronously',
    callStack: ['main()', 'console.log("sync start")'],
    webApis: [],
    microtasks: [],
    macrotasks: [],
    consoleOut: ['sync start'],
  },
  {
    label: '2. setTimeout(..., 0) schedules a macrotask via Web API',
    callStack: ['main()', 'setTimeout(cb, 0)'],
    webApis: ['Timer (0ms)'],
    microtasks: [],
    macrotasks: ['timeout cb'],
    consoleOut: ['sync start'],
  },
  {
    label: '3. Promise.resolve().then(...) queues a microtask',
    callStack: ['main()', 'Promise.then(cb)'],
    webApis: [],
    microtasks: ['promise cb'],
    macrotasks: ['timeout cb'],
    consoleOut: ['sync start'],
  },
  {
    label: '4. console.log("sync end") finishes synchronous frame',
    callStack: [],
    webApis: [],
    microtasks: ['promise cb'],
    macrotasks: ['timeout cb'],
    consoleOut: ['sync start', 'sync end'],
  },
  {
    label: '5. Call stack empty -> Microtask queue drains BEFORE macrotasks!',
    callStack: ['promise cb()'],
    webApis: [],
    microtasks: [],
    macrotasks: ['timeout cb'],
    consoleOut: ['sync start', 'sync end', 'microtask: promise'],
  },
  {
    label: '6. Next turn runs macrotask queue (setTimeout callback)',
    callStack: ['timeout cb()'],
    webApis: [],
    microtasks: [],
    macrotasks: [],
    consoleOut: ['sync start', 'sync end', 'microtask: promise', 'macrotask: timeout'],
  },
];

function EventLoopLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [step, setStep] = useState(0);
  const frame = EVENT_LOOP_FRAMES[step];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{frame.label}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={step >= EVENT_LOOP_FRAMES.length - 1}
            onClick={() => {
              setStep((s) => Math.min(EVENT_LOOP_FRAMES.length - 1, s + 1));
              onInteract();
            }}
            className="liquid-glass-btn-primary inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-40"
          >
            <Play size={11} aria-hidden="true" />
            Step Next ({step}/{EVENT_LOOP_FRAMES.length - 1})
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(EVENT_LOOP_FRAMES.length - 1);
              onInteract();
            }}
            className="liquid-glass-btn-secondary rounded-full px-3 py-1.5 text-xs font-semibold"
          >
            Run All
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="liquid-glass-pill rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
            aria-label="Reset event loop"
          >
            <RotateCcw size={12} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ['Call Stack', frame.callStack, 'border-blue-500/30 bg-blue-500/[0.07]'],
            ['Microtask Queue', frame.microtasks, 'border-emerald-500/30 bg-emerald-500/[0.08]'],
            ['Macrotask Queue', frame.macrotasks, 'border-amber-500/30 bg-amber-500/[0.08]'],
            ['Console Output', frame.consoleOut, 'border-slate-900/10 bg-slate-900/[0.04] dark:border-white/10 dark:bg-white/[0.04]'],
          ] as const
        ).map(([title, items, tone]) => (
          <div key={title} className={`rounded-2xl border p-3 text-xs ${tone}`}>
            <p className="font-bold text-slate-900 dark:text-slate-100">{title}</p>
            <ul className="mt-2 space-y-1 font-mono text-[11px]">
              {items.length === 0 ? (
                <li className="text-slate-500 dark:text-slate-400">(empty)</li>
              ) : (
                items.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg bg-white/70 px-2 py-1 text-slate-900 dark:bg-black/30 dark:text-slate-100"
                  >
                    {item}
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Track 05: Interactive Git Branch & Merge Graph                  */
/* ------------------------------------------------------------------ */
interface GitCommit {
  id: string;
  branch: 'main' | 'feature';
  x: number;
  y: number;
  parent: string | null;
  mergeParent?: string | null;
}

function GitGraphLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [commits, setCommits] = useState<GitCommit[]>([
    { id: 'c1', branch: 'main', x: 50, y: 40, parent: null },
    { id: 'c2', branch: 'main', x: 130, y: 40, parent: 'c1' },
  ]);
  const [head, setHead] = useState<'main' | 'feature'>('main');
  const [hasFeature, setHasFeature] = useState(false);

  const mainTip = [...commits].reverse().find((c) => c.branch === 'main') ?? commits[0];
  const featureTip = [...commits].reverse().find((c) => c.branch === 'feature') ?? null;

  function addCommit() {
    onInteract();
    if (commits.length >= 8) return;
    const nextNum = commits.length + 1;
    const parent = head === 'feature' ? featureTip ?? mainTip : mainTip;
    const maxX = Math.max(...commits.map((c) => c.x));
    setCommits((prev) => [
      ...prev,
      {
        id: `c${nextNum}`,
        branch: head,
        x: Math.min(540, maxX + 75),
        y: head === 'feature' ? 105 : 40,
        parent: parent.id,
      },
    ]);
  }

  function createFeatureBranch() {
    onInteract();
    setHasFeature(true);
    setHead('feature');
  }

  function mergeFeature() {
    if (!featureTip || commits.length >= 8) return;
    onInteract();
    const nextNum = commits.length + 1;
    const maxX = Math.max(...commits.map((c) => c.x));
    setHead('main');
    setCommits((prev) => [
      ...prev,
      {
        id: `m${nextNum}`,
        branch: 'main',
        x: Math.min(540, maxX + 75),
        y: 40,
        parent: mainTip.id,
        mergeParent: featureTip.id,
      },
    ]);
  }

  function reset() {
    setCommits([
      { id: 'c1', branch: 'main', x: 50, y: 40, parent: null },
      { id: 'c2', branch: 'main', x: 130, y: 40, parent: 'c1' },
    ]);
    setHead('main');
    setHasFeature(false);
  }

  const byId = new Map(commits.map((c) => [c.id, c]));

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          disabled={commits.length >= 8}
          onClick={addCommit}
          className="liquid-glass-btn-primary rounded-full px-3.5 py-1.5 font-bold disabled:opacity-40"
        >
          Commit on {head}
        </button>
        {!hasFeature ? (
          <button
            type="button"
            onClick={createFeatureBranch}
            className="liquid-glass-btn-secondary rounded-full px-3.5 py-1.5 font-semibold"
          >
            Branch feature
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setHead((h) => (h === 'main' ? 'feature' : 'main'));
                onInteract();
              }}
              className="liquid-glass-btn-secondary rounded-full px-3.5 py-1.5 font-semibold"
            >
              Switch to {head === 'main' ? 'feature' : 'main'}
            </button>
            <button
              type="button"
              disabled={!featureTip || commits.length >= 8}
              onClick={mergeFeature}
              className="glass-accent-pill px-3.5 py-1.5 font-semibold disabled:opacity-40"
            >
              Merge feature → main
            </button>
          </>
        )}
        <button
          type="button"
          onClick={reset}
          className="liquid-glass-pill px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-200"
        >
          Reset
        </button>
        <span className="ml-auto font-mono text-[11px] text-slate-600 dark:text-slate-300">
          HEAD → {head}
        </span>
      </div>

      <div className="liquid-glass-inset overflow-x-auto rounded-2xl p-3">
        <svg viewBox="0 0 600 140" className="h-32 w-full min-w-[360px]" role="img" aria-label="Interactive Git commit graph">
          {commits.map((c) => {
            const p = c.parent ? byId.get(c.parent) : null;
            const mp = c.mergeParent ? byId.get(c.mergeParent) : null;
            return (
              <g key={`edges-${c.id}`}>
                {p && (
                  <path
                    d={`M ${p.x} ${p.y} C ${(p.x + c.x) / 2} ${p.y}, ${(p.x + c.x) / 2} ${c.y}, ${c.x} ${c.y}`}
                    fill="none"
                    stroke={c.branch === 'feature' ? '#10b981' : 'var(--accent)'}
                    strokeWidth="2.5"
                    strokeOpacity="0.7"
                  />
                )}
                {mp && (
                  <path
                    d={`M ${mp.x} ${mp.y} C ${(mp.x + c.x) / 2} ${mp.y}, ${(mp.x + c.x) / 2} ${c.y}, ${c.x} ${c.y}`}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                )}
              </g>
            );
          })}

          {commits.map((c) => {
            const isHead =
              (head === 'main' && mainTip.id === c.id) ||
              (head === 'feature' && (featureTip?.id ?? mainTip.id) === c.id);
            return (
              <g key={c.id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isHead ? 15 : 13}
                  fill={c.branch === 'feature' ? '#10b981' : 'var(--accent)'}
                  stroke={isHead ? '#ffffff' : 'transparent'}
                  strokeWidth={isHead ? 3 : 0}
                />
                <text
                  x={c.x}
                  y={c.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#ffffff"
                  fontFamily="monospace"
                >
                  {c.id}
                </text>
                {isHead && (
                  <text
                    x={c.x}
                    y={c.y - 20}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="currentColor"
                  >
                    HEAD ({head})
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Tracks 06, 07: React Render & Next.js Server/Client Boundary    */
/* ------------------------------------------------------------------ */
function ReactBoundaryLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [serverTag, setServerTag] = useState<'all' | 'core'>('all');
  const [clientCount, setClientCount] = useState(1);
  const [serverRenders, setServerRenders] = useState(1);
  const [clientRenders, setClientRenders] = useState(1);

  const serverItems =
    serverTag === 'all'
      ? ['ServerAuthCheck', 'LessonCatalog', 'SidebarNav']
      : ['ServerAuthCheck', 'LessonCatalog'];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-blue-500/30 bg-blue-500/[0.07] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-900 dark:text-slate-100">Server Component</span>
            <span className="font-mono text-[11px] text-blue-700 dark:text-blue-300">
              Renders: {serverRenders} · 0 KB client JS
            </span>
          </div>
          <p className="mt-1.5 text-slate-600 dark:text-slate-300">
            Reads database / filesystem directly and sends serializable props across the RSC boundary.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setServerTag((t) => (t === 'all' ? 'core' : 'all'));
                setServerRenders((r) => r + 1);
                setClientRenders((r) => r + 1);
                onInteract();
              }}
              className="liquid-glass-btn-secondary rounded-full px-3 py-1 text-xs font-semibold"
            >
              Change Server Prop ({serverTag})
            </button>
          </div>
          <pre className="mt-2.5 rounded-xl bg-black/10 p-2 font-mono text-[11px] dark:bg-black/30">
            {JSON.stringify({ initialItems: serverItems })}
          </pre>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.07] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-900 dark:text-slate-100">Client Island (&apos;use client&apos;)</span>
            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
              Renders: {clientRenders}
            </span>
          </div>
          <p className="mt-1.5 text-slate-600 dark:text-slate-300">
            Interactive state updates re-render ONLY the client island — the Server Component does not rerun!
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setClientCount((c) => c + 1);
                setClientRenders((r) => r + 1);
                onInteract();
              }}
              className="liquid-glass-btn-primary rounded-full px-3.5 py-1 text-xs font-bold"
            >
              Client state +1 ({clientCount})
            </button>
            <span className="text-[11px] text-slate-600 dark:text-slate-300">
              Props received: {serverItems.length} items
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Track 09: Zod Validation & TanStack Query Cache Lifecycle       */
/* ------------------------------------------------------------------ */
type CacheState = 'idle' | 'fetching' | 'fresh' | 'stale' | 'invalidated' | 'gc';

function ZodQueryLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [payloadMode, setPayloadMode] = useState<'valid' | 'badEmail'>('valid');
  const [cacheState, setCacheState] = useState<CacheState>('fresh');

  const transition = (next: CacheState) => {
    setCacheState(next);
    onInteract();
  };

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
        <p className="font-bold text-slate-900 dark:text-slate-100">1. Zod Schema Parse</p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPayloadMode('valid');
              onInteract();
            }}
            className={`rounded-full px-3 py-1 font-semibold ${
              payloadMode === 'valid' ? 'glass-accent-pill' : 'liquid-glass-pill'
            }`}
          >
            Valid Payload
          </button>
          <button
            type="button"
            onClick={() => {
              setPayloadMode('badEmail');
              onInteract();
            }}
            className={`rounded-full px-3 py-1 font-semibold ${
              payloadMode === 'badEmail'
                ? 'border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                : 'liquid-glass-pill'
            }`}
          >
            Invalid Payload
          </button>
        </div>
        <pre className="mt-2.5 rounded-xl bg-black/10 p-2 font-mono text-[11px] whitespace-pre-wrap dark:bg-black/30">
          {payloadMode === 'valid'
            ? 'safeParse({ title: "Ship API", priority: 2 })\n→ { success: true, data: { title: "Ship API", priority: 2 } }'
            : 'safeParse({ title: "", priority: "high" })\n→ { success: false, issues: ["title: min 1 char", "priority: expected number"] }'}
        </pre>
      </div>

      <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-slate-900 dark:text-slate-100">2. Query Cache Lifecycle</p>
          <span className="glass-accent-pill px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
            {cacheState}
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(
            [
              ['fetching', 'Mount / Fetch'],
              ['fresh', '200 Fresh'],
              ['stale', 'staleTime Elapsed'],
              ['invalidated', 'Invalidate'],
              ['gc', 'Unmount (GC)'],
            ] as const
          ).map(([st, lbl]) => (
            <button
              key={st}
              type="button"
              onClick={() => transition(st)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                cacheState === st ? 'glass-accent-pill' : 'liquid-glass-pill text-slate-700 dark:text-slate-300'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
          {cacheState === 'fresh'
            ? 'Cached data is served instantly with zero background network request.'
            : cacheState === 'stale'
              ? 'Cached data displays immediately while a background refetch checks for updates.'
              : cacheState === 'invalidated'
                ? 'Active observers refetch immediately after a mutation invalidates ["tasks"].'
                : cacheState === 'gc'
                  ? 'No active observers remain; entry is garbage-collected after gcTime.'
                  : 'Request in flight — UI shows skeleton or previous placeholder data.'}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Tracks 10, 11: HTTP / NestJS Request Pipeline Tracer            */
/* ------------------------------------------------------------------ */
function NestPipelineLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [validToken, setValidToken] = useState(true);
  const [adminRole, setAdminRole] = useState(true);
  const [validBody, setValidBody] = useState(true);

  const stages = [
    { name: 'Middleware', ok: true, status: null, note: 'Request ID & JSON parser' },
    {
      name: 'Auth Guard',
      ok: validToken,
      status: 401,
      note: validToken ? 'Bearer JWT verified' : '401 Unauthorized — stops here',
    },
    {
      name: 'Role Guard',
      ok: validToken && adminRole,
      status: 403,
      note: !validToken ? 'Skipped' : adminRole ? 'Role=admin allowed' : '403 Forbidden — stops here',
    },
    {
      name: 'Zod Pipe',
      ok: validToken && adminRole && validBody,
      status: 400,
      note: !validToken || !adminRole ? 'Skipped' : validBody ? 'DTO validated' : '400 Bad Request — stops here',
    },
    {
      name: 'Controller',
      ok: validToken && adminRole && validBody,
      status: 200,
      note: validToken && adminRole && validBody ? '200 OK JSON serialized' : 'Not reached',
    },
  ];

  const finalStatus = !validToken ? '401 Unauthorized' : !adminRole ? '403 Forbidden' : !validBody ? '400 Bad Request' : '200 OK';

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {(
          [
            ['Valid Auth Token', validToken, () => setValidToken((v) => !v)],
            ['Admin Role', adminRole, () => setAdminRole((v) => !v)],
            ['Valid Zod Body', validBody, () => setValidBody((v) => !v)],
          ] as const
        ).map(([label, active, toggle]) => (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={() => {
              toggle();
              onInteract();
            }}
            className={`rounded-full px-3 py-1.5 font-semibold transition-colors ${
              active
                ? 'border border-emerald-500/35 bg-emerald-500/[0.12] text-emerald-800 dark:text-emerald-300'
                : 'border border-rose-500/35 bg-rose-500/[0.12] text-rose-700 dark:text-rose-300'
            }`}
          >
            {label}: {active ? 'ON' : 'OFF'}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs font-bold glass-accent-text">
          Result: {finalStatus}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-5">
        {stages.map((st, idx) => {
          const stoppedHere =
            (idx === 1 && !validToken) ||
            (idx === 2 && validToken && !adminRole) ||
            (idx === 3 && validToken && adminRole && !validBody);
          return (
            <div
              key={st.name}
              className={`rounded-2xl border p-2.5 text-xs ${
                stoppedHere
                  ? 'border-rose-500/45 bg-rose-500/[0.12] text-rose-900 dark:text-rose-200'
                  : st.ok
                    ? 'border-emerald-500/35 bg-emerald-500/[0.08] text-slate-900 dark:text-slate-100'
                    : 'border-slate-900/10 bg-slate-900/[0.03] text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400'
              }`}
            >
              <p className="font-bold">{idx + 1}. {st.name}</p>
              <p className="mt-1 text-[11px] leading-4">{st.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Tracks 12, 13, 14: PostgreSQL Index & Isolation Lab             */
/* ------------------------------------------------------------------ */
function PostgresLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [indexOn, setIndexOn] = useState(true);
  const [isolation, setIsolation] = useState<'read-committed' | 'serializable'>('read-committed');

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-slate-900 dark:text-slate-100">Query Planner (100,000 rows)</p>
          <button
            type="button"
            onClick={() => {
              setIndexOn((v) => !v);
              onInteract();
            }}
            className={`rounded-full px-3 py-1 font-semibold ${
              indexOn ? 'glass-accent-pill' : 'liquid-glass-pill text-slate-700 dark:text-slate-300'
            }`}
          >
            B-Tree Index: {indexOn ? 'ON' : 'OFF'}
          </button>
        </div>
        <p className="mt-2 font-mono text-[11px] text-slate-700 dark:text-slate-300">
          {indexOn ? 'Index Scan using idx_orders_tenant_created' : 'Seq Scan on orders (full table scan)'}
        </p>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              indexOn ? 'w-[6%] bg-emerald-500' : 'w-[96%] bg-amber-500'
            }`}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
          {indexOn
            ? 'Rows examined: ~18 · Estimated latency: 0.4 ms'
            : 'Rows examined: 100,000 · Estimated latency: 48.2 ms'}
        </p>
      </div>

      <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-slate-900 dark:text-slate-100">Concurrent Write Isolation</p>
          <div className="flex gap-1.5">
            {(
              [
                ['read-committed', 'READ COMMITTED'],
                ['serializable', 'SERIALIZABLE'],
              ] as const
            ).map(([iso, label]) => (
              <button
                key={iso}
                type="button"
                onClick={() => {
                  setIsolation(iso);
                  onInteract();
                }}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  isolation === iso ? 'glass-accent-pill' : 'liquid-glass-pill'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2.5 leading-5 text-slate-600 dark:text-slate-300">
          {isolation === 'read-committed'
            ? 'Two concurrent balance checks can both read $100 before either commits (write skew risk unless you use SELECT ... FOR UPDATE or atomic UPDATE).'
            : 'PostgreSQL detects serialization conflicts and aborts one transaction with SQLSTATE 40001 so your app safely retries.'}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Tracks 15–18: Multi-Tenant IDOR Guard & Webhook Retry Lab       */
/* ------------------------------------------------------------------ */
function SecurityWebhookLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [scopedQuery, setScopedQuery] = useState(true);
  const [attempt, setAttempt] = useState(1);

  const delays = ['0 ms (initial)', '500 ms + jitter', '1,000 ms + jitter', '2,000 ms (delivered · deduplicated)'];

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-slate-900 dark:text-slate-100">Tenant IDOR Guard</p>
          <button
            type="button"
            onClick={() => {
              setScopedQuery((v) => !v);
              onInteract();
            }}
            className={`rounded-full px-3 py-1 font-semibold ${
              scopedQuery
                ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                : 'border border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {scopedQuery ? 'Tenant-Scoped' : 'Unscoped (Vulnerable)'}
          </button>
        </div>
        <p className="mt-2 font-mono text-[11px] text-slate-700 dark:text-slate-300">
          Actor: tenant_A · Requests: GET /invoices/inv_tenantB
        </p>
        <p className="mt-2 text-[11px] font-semibold">
          {scopedQuery ? (
            <span className="text-emerald-700 dark:text-emerald-400">
              WHERE id = $1 AND tenant_id = $2 → 404 Not Found (cross-tenant blocked).
            </span>
          ) : (
            <span className="text-rose-600 dark:text-rose-400">
              WHERE id = $1 → 200 OK leaks tenant_B invoice! Always enforce tenant predicate + RLS.
            </span>
          )}
        </p>
      </div>

      <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-slate-900 dark:text-slate-100">Idempotent Webhook Retry</p>
          <button
            type="button"
            onClick={() => {
              setAttempt((a) => (a >= 4 ? 1 : a + 1));
              onInteract();
            }}
            className="glass-accent-pill px-3 py-1 font-semibold"
          >
            Simulate Retry ({attempt}/4)
          </button>
        </div>
        <p className="mt-2 font-mono text-[11px] text-slate-700 dark:text-slate-300">
          Key: wh_evt_9481 · Backoff: {delays[attempt - 1]}
        </p>
        <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
          {attempt < 4
            ? `Simulated 503 outage on attempt #${attempt} — sender retains same HMAC envelope & delivery ID.`
            : 'Delivered on attempt #4! Duplicate replay with same ID is safely ignored by the transactional inbox.'}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Tracks 19–27: Production Delivery & Incident Triage Simulator  */
/* ------------------------------------------------------------------ */
function ProductionOpsLab({ onInteract }: { onInteract: LabActionTrigger }) {
  const [canarySpike, setCanarySpike] = useState(false);
  const [dbFailover, setDbFailover] = useState(false);
  const [rateLimiter, setRateLimiter] = useState(true);

  const errorRate = (canarySpike ? 4.8 : 0.12) + (dbFailover ? 1.9 : 0) + (!rateLimiter ? 2.4 : 0);
  const sloHealthy = errorRate < 1.0;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            setCanarySpike((v) => !v);
            onInteract();
          }}
          className={`rounded-full px-3 py-1.5 font-semibold ${
            canarySpike
              ? 'border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
              : 'liquid-glass-pill text-slate-700 dark:text-slate-300'
          }`}
        >
          Canary 5xx Spike: {canarySpike ? 'ACTIVE' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => {
            setDbFailover((v) => !v);
            onInteract();
          }}
          className={`rounded-full px-3 py-1.5 font-semibold ${
            dbFailover
              ? 'border border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300'
              : 'liquid-glass-pill text-slate-700 dark:text-slate-300'
          }`}
        >
          Primary DB Failover: {dbFailover ? 'ACTIVE' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRateLimiter((v) => !v);
            onInteract();
          }}
          className={`rounded-full px-3 py-1.5 font-semibold ${
            rateLimiter
              ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
              : 'border border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
          }`}
        >
          Edge Rate Limiter: {rateLimiter ? 'ENABLED' : 'BYPASSED'}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div
          className={`rounded-2xl border p-3.5 text-xs ${
            sloHealthy
              ? 'border-emerald-500/35 bg-emerald-500/[0.08]'
              : 'border-rose-500/40 bg-rose-500/[0.09]'
          }`}
        >
          <p className="font-bold text-slate-900 dark:text-slate-100">
            Live SLO Status: {sloHealthy ? 'Within Budget (99.9%)' : 'Error Budget Burning Fast'}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
            5xx rate: {errorRate.toFixed(2)}% · Alert threshold: 1.00%
          </p>
        </div>
        <div className="liquid-glass-inset rounded-2xl p-3.5 text-xs">
          <p className="font-bold text-slate-900 dark:text-slate-100">Recommended Runbook Action</p>
          <p className="mt-1 leading-5 text-slate-600 dark:text-slate-300">
            {canarySpike
              ? 'Halt canary rollout immediately and shift 100% traffic back to the previous immutable release.'
              : dbFailover
                ? 'Enable read-only degradation banner, drain connection pools, and promote standby replica.'
                : !rateLimiter
                  ? 'Re-enable token-bucket edge rate limiting before abusive bursts saturate worker queues.'
                  : 'All release checks green — safe to advance progressive rollout.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Track Router & Shell                                               */
/* ------------------------------------------------------------------ */
interface LabConfig {
  id: string;
  title: string;
  subtitle: string;
  Icon: typeof Globe;
}

function getLabConfig(trackId: string): LabConfig {
  const num = Number.parseInt(trackId, 10);
  if (num === 0 || num === 1) {
    return {
      id: 'trust-boundary',
      title: 'Web Request & Trust-Boundary Simulator',
      subtitle: 'Inspect what stays in the browser, crosses the network wire, or remains private on the server.',
      Icon: Globe,
    };
  }
  if (num === 2 || num === 8) {
    return {
      id: 'css-contrast',
      title: 'CSS Layout & Liquid Glass Contrast Tuner',
      subtitle: 'Adjust flex/grid alignment, spacing, and surface opacity while verifying live WCAG contrast.',
      Icon: Palette,
    };
  }
  if (num === 3 || num === 4) {
    return {
      id: 'event-loop',
      title: 'JS Event Loop & Microtask Queue Stepper',
      subtitle: 'Step through Call Stack, Microtasks, and Macrotasks to see exact execution order.',
      Icon: Cpu,
    };
  }
  if (num === 5) {
    return {
      id: 'git-graph',
      title: 'Interactive Git Branch & Merge Graph',
      subtitle: 'Commit, branch, switch, and merge while watching HEAD and the commit DAG update live.',
      Icon: GitBranch,
    };
  }
  if (num === 6 || num === 7) {
    return {
      id: 'react-boundary',
      title: 'React Render & Next.js Server/Client Lab',
      subtitle: 'Compare Server Component serialization against isolated Client Island re-renders.',
      Icon: Layers,
    };
  }
  if (num === 9) {
    return {
      id: 'zod-query',
      title: 'Zod Validation & Query Cache Lifecycle Lab',
      subtitle: 'Test runtime schema validation alongside TanStack Query fresh, stale, and GC transitions.',
      Icon: Workflow,
    };
  }
  if (num === 10 || num === 11) {
    return {
      id: 'nest-pipeline',
      title: 'HTTP & NestJS Request Pipeline Tracer',
      subtitle: 'Toggle auth tokens, roles, and Zod payloads to see which stage short-circuits the request.',
      Icon: ShieldCheck,
    };
  }
  if (num >= 12 && num <= 14) {
    return {
      id: 'postgres-lab',
      title: 'PostgreSQL Index Scan & Isolation Lab',
      subtitle: 'Compare B-Tree index scans vs full sequential scans and concurrent transaction isolation.',
      Icon: Database,
    };
  }
  if (num >= 15 && num <= 18) {
    return {
      id: 'security-webhook',
      title: 'Multi-Tenant IDOR Guard & Webhook Retry Lab',
      subtitle: 'Verify tenant scoping against cross-tenant reads and trace idempotent backoff retries.',
      Icon: ShieldAlert,
    };
  }
  return {
    id: 'production-ops',
    title: 'Production Delivery & Incident Triage Simulator',
    subtitle: 'Simulate canary spikes, failovers, and rate limits to inspect SLO impact and rollback runbooks.',
    Icon: Activity,
  };
}

export function TrackConceptLab({
  trackId,
  lessonId,
}: {
  trackId: string;
  lessonId: string;
}) {
  const [open, setOpen] = useState(false);
  const interactedRef = useRef(false);
  const config = getLabConfig(trackId);
  const Icon = config.Icon;

  const handleInteract = useCallback(() => {
    if (interactedRef.current) return;
    interactedRef.current = true;
    useAcademyUI.getState().recordStudyAction('Explored concept lab');
  }, []);

  return (
    <section
      aria-label={`Interactive concept lab: ${config.title}`}
      data-concept-lab={config.id}
      data-concept-lesson={lessonId}
      className={`liquid-glass-card min-w-0 transition-all ${
        open ? 'my-5 rounded-[24px] p-4 sm:p-5' : 'my-3 rounded-2xl px-4 py-2.5'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`glass-accent-pill flex shrink-0 items-center justify-center transition-all ${
              open ? 'h-9 w-9 rounded-2xl' : 'h-7 w-7 rounded-xl'
            }`}
          >
            <Icon size={open ? 17 : 15} aria-hidden="true" />
          </span>

          {open ? (
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider glass-accent-text">
                  <Sparkles size={11} aria-hidden="true" />
                  Track {trackId} Concept Lab
                </span>
              </div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-base dark:text-slate-100">
                {config.title}
              </h2>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden shrink-0 items-center gap-1 font-mono text-xs font-semibold glass-accent-text sm:inline-flex">
                <Sparkles size={11} aria-hidden="true" />
                Track {trackId} Lab
              </span>
              <span aria-hidden="true" className="hidden text-slate-400 sm:inline">
                ·
              </span>
              <h2 className="truncate text-[13px] font-semibold text-slate-900 sm:text-sm dark:text-slate-100">
                {config.title}
              </h2>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all active:scale-[0.98] ${
            open
              ? 'liquid-glass-pill min-h-8 text-slate-700 dark:text-slate-200'
              : 'glass-accent-pill min-h-7 hover:opacity-90'
          }`}
        >
          <span>{open ? 'Hide lab' : 'Try interactive lab'}</span>
          {open ? (
            <ChevronUp size={13} aria-hidden="true" />
          ) : (
            <ChevronDown size={13} aria-hidden="true" />
          )}
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-slate-900/[0.08] pt-4 dark:border-white/[0.10]">
          <p className="mb-3.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {config.subtitle}
          </p>
          {config.id === 'trust-boundary' && <TrustBoundaryLab onInteract={handleInteract} />}
          {config.id === 'css-contrast' && <CssContrastLab onInteract={handleInteract} />}
          {config.id === 'event-loop' && <EventLoopLab onInteract={handleInteract} />}
          {config.id === 'git-graph' && <GitGraphLab onInteract={handleInteract} />}
          {config.id === 'react-boundary' && <ReactBoundaryLab onInteract={handleInteract} />}
          {config.id === 'zod-query' && <ZodQueryLab onInteract={handleInteract} />}
          {config.id === 'nest-pipeline' && <NestPipelineLab onInteract={handleInteract} />}
          {config.id === 'postgres-lab' && <PostgresLab onInteract={handleInteract} />}
          {config.id === 'security-webhook' && <SecurityWebhookLab onInteract={handleInteract} />}
          {config.id === 'production-ops' && <ProductionOpsLab onInteract={handleInteract} />}
        </div>
      )}
    </section>
  );
}
