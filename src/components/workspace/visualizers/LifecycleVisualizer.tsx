'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, RefreshCcwDot, Repeat, Terminal } from 'lucide-react';

type PhaseId = 'mount' | 'update' | 'unmount';

interface Phase {
  id: PhaseId;
  label: string;
  steps: string[];
  pillActive: string;
  stepIndex: string;
}

const PHASES: Phase[] = [
  {
    id: 'mount',
    label: 'Mount',
    steps: [
      'useState initializers run',
      'App() renders for the first time',
      'React commits the tree to the DOM',
      'useEffect callbacks fire (after paint)',
    ],
    pillActive:
      'border-emerald-500/40 bg-emerald-500/[0.12] text-emerald-700 shadow-[0_4px_16px_rgba(16,185,129,0.16)] dark:border-emerald-400/40 dark:bg-emerald-400/[0.14] dark:text-emerald-300',
    stepIndex: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'update',
    label: 'Update',
    steps: [
      'A handler calls setState',
      'React re-runs App() with fresh state',
      'DOM is diffed and patched minimally',
      'Previous cleanup runs, then effects re-fire',
    ],
    pillActive:
      'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[0_4px_16px_var(--accent-soft)]',
    stepIndex: 'glass-accent-text',
  },
  {
    id: 'unmount',
    label: 'Unmount',
    steps: [
      'Cleanup functions run (listeners, timers)',
      'React removes the DOM nodes',
      'Memory is released - the component is gone',
    ],
    pillActive:
      'border-indigo-500/40 bg-indigo-500/[0.12] text-indigo-700 shadow-[0_4px_16px_rgba(99,102,241,0.18)] dark:border-indigo-400/40 dark:bg-indigo-400/[0.15] dark:text-indigo-200',
    stepIndex: 'text-indigo-600 dark:text-indigo-300',
  },
];

const KIND_COLORS: Record<PhaseId, string> = {
  mount: '#34d399',
  update: '#38bdf8',
  unmount: '#818cf8',
};

const MICRO_LABEL =
  'text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300';

const DEMO_BUTTON =
  'flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/[0.12] px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-all hover:bg-emerald-500/[0.2] active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:border-emerald-400/35 dark:bg-emerald-400/[0.14] dark:text-emerald-300';

const RERENDER_BUTTON =
  'glass-accent-pill flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all hover:brightness-105 active:scale-95 disabled:pointer-events-none disabled:opacity-40';

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

interface LogLine {
  id: number;
  kind: PhaseId;
  text: string;
}

interface DemoStep {
  at: number;
  phase: PhaseId;
  text: string;
}

const DEMO_SCRIPT: DemoStep[] = [
  { at: 0, phase: 'mount', text: '[mount] effect fired' },
  { at: 700, phase: 'update', text: '[update] cleanup -> effect (count 1)' },
  { at: 1400, phase: 'update', text: '[update] cleanup -> effect (count 2)' },
  { at: 2100, phase: 'unmount', text: '[unmount] cleanup ran' },
];

export default function LifecycleVisualizer({ className }: { className?: string }) {
  const [phaseId, setPhaseId] = useState<PhaseId>('mount');
  const [log, setLog] = useState<LogLine[]>([]);
  const [playing, setPlaying] = useState<boolean>(false);

  const logRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const lineId = useRef<number>(0);
  const renderCount = useRef<number>(1);

  const phase = PHASES.find((p) => p.id === phaseId) ?? PHASES[0];

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((t) => clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  const pushLine = (kind: PhaseId, text: string) => {
    lineId.current += 1;
    const entry: LogLine = { id: lineId.current, kind, text };
    setLog((prev) => [...prev, entry].slice(-8));
  };

  const runDemo = () => {
    if (playing) return;
    setPlaying(true);
    DEMO_SCRIPT.forEach((step) => {
      timers.current.push(
        setTimeout(() => {
          setPhaseId(step.phase);
          pushLine(step.phase, step.text);
        }, step.at)
      );
    });
    timers.current.push(setTimeout(() => setPlaying(false), 2900));
  };

  const rerender = () => {
    if (playing) return;
    pushLine('update', `[update] cleanup -> effect (count ${renderCount.current})`);
    renderCount.current += 1;
    setPhaseId('update');
  };

  return (
    <div className={cx('liquid-glass-card rounded-[14px] p-5', className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/[0.11] dark:border-indigo-400/25 dark:bg-indigo-400/[0.14]">
            <RefreshCcwDot
              size={16}
              className="text-indigo-600 dark:text-indigo-300"
              aria-hidden="true"
            />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Component lifecycle, phase by phase
          </h3>
        </div>
        <span className={MICRO_LABEL}>Interactive</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {PHASES.map((p) => {
          const selected = phaseId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setPhaseId(p.id)}
              className={cx(
                'cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-all duration-200',
                selected
                  ? p.pillActive
                  : 'border-slate-900/[0.08] bg-slate-900/[0.03] text-slate-600 hover:border-slate-900/[0.15] hover:text-slate-900 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/[0.18] dark:hover:text-white'
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className={MICRO_LABEL}>Sequence</span>
        <span
          className={cx(
            'text-[10px] font-bold uppercase tracking-[0.16em]',
            phase.stepIndex
          )}
        >
          {phase.label}
        </span>
      </div>

      <div className="mt-2.5 min-h-[11rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={phase.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="flex flex-col gap-2"
          >
            {phase.steps.map((step, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.06, duration: 0.25, ease: 'easeOut' }}
                className="liquid-glass-inset flex items-center gap-3 rounded-xl px-3.5 py-2.5"
              >
                <span
                  className={cx('font-mono text-[11px] font-bold tabular-nums', phase.stepIndex)}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {step}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-slate-600 dark:text-slate-300" aria-hidden="true" />
          <span className={MICRO_LABEL}>Console</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={rerender}
            disabled={playing}
            className={RERENDER_BUTTON}
          >
            <Repeat size={13} aria-hidden="true" />
            Re-render
          </button>
          <button
            type="button"
            onClick={runDemo}
            disabled={playing}
            className={DEMO_BUTTON}
          >
            <Play size={13} aria-hidden="true" />
            {playing ? 'Running...' : 'Run demo'}
          </button>
        </div>
      </div>

      <div
        ref={logRef}
        className="liquid-glass-code mt-2.5 max-h-24 overflow-y-auto rounded-2xl p-3"
      >
        {log.length === 0 ? (
          <div className="py-0.5 font-mono text-[11px] text-slate-400">
            {'// console output appears here'}
          </div>
        ) : (
          log.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex items-center gap-2 py-0.5 font-mono text-[11px]"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: KIND_COLORS[line.kind],
                  boxShadow: `0 0 6px ${KIND_COLORS[line.kind]}`,
                }}
              />
              <span className="text-slate-300">{line.text}</span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
