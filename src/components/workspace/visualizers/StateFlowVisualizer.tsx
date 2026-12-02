'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Workflow } from 'lucide-react';

type AccentKey = 'accent' | 'indigo' | 'emerald';

interface AccentStyle {
  active: string;
  dot: string;
}

const ACCENTS: Record<AccentKey, AccentStyle> = {
  accent: {
    active:
      'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[0_6px_20px_var(--accent-soft)]',
    dot: 'var(--accent)',
  },
  indigo: {
    active:
      'border-indigo-500/45 bg-indigo-500/[0.12] text-indigo-700 shadow-[0_6px_20px_rgba(99,102,241,0.18)] dark:border-indigo-400/45 dark:bg-indigo-400/[0.15] dark:text-indigo-200',
    dot: '#6366f1',
  },
  emerald: {
    active:
      'border-emerald-500/45 bg-emerald-500/[0.12] text-emerald-700 shadow-[0_6px_20px_rgba(16,185,129,0.18)] dark:border-emerald-400/45 dark:bg-emerald-400/[0.15] dark:text-emerald-300',
    dot: '#10b981',
  },
};

interface FlowNode {
  label: string;
  accent: AccentKey;
}

const NODES: FlowNode[] = [
  { label: 'Event', accent: 'accent' },
  { label: 'setCount()', accent: 'indigo' },
  { label: 'Render', accent: 'indigo' },
  { label: 'Commit', accent: 'accent' },
  { label: 'DOM', accent: 'emerald' },
];

const CAPTIONS: string[] = [
  'Event captured on <button>',
  'setCount schedules an update',
  'React calls App() again',
  'New tree committed',
  'DOM patched with new count',
];

const STEP_MS = 380;
const HOLD_MS = 2200;
const RESET_DELAY_MS = 1600;

const TIMES: number[] = NODES.map((_, i) => i / (NODES.length - 1));

const MICRO_LABEL =
  'text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400';

const TRACE_BUTTON =
  'glass-accent-pill flex h-9 w-9 cursor-pointer items-center justify-center transition-all hover:brightness-105 active:scale-95';

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

interface PulseState {
  id: number;
  centers: number[];
}

export default function StateFlowVisualizer({ className }: { className?: string }) {
  const [count, setCount] = useState<number>(3);
  const [activePhase, setActivePhase] = useState<number | null>(null);
  const [pulse, setPulse] = useState<PulseState | null>(null);

  const flowRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((t) => clearTimeout(t));
    };
  }, []);

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };

  const triggerFlow = () => {
    clearTimers();
    const container = flowRef.current;
    if (!container) return;
    const bounds = container.getBoundingClientRect();
    const centers: number[] = [];
    for (const el of nodeRefs.current) {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      centers.push(rect.left - bounds.left + rect.width / 2);
    }

    setPulse({ id: Date.now(), centers });

    NODES.forEach((_, i) => {
      timers.current.push(setTimeout(() => setActivePhase(i), i * STEP_MS));
    });
    timers.current.push(
      setTimeout(() => setActivePhase(null), HOLD_MS + RESET_DELAY_MS)
    );
  };

  const bump = (delta: number) => {
    setCount((c) => c + delta);
    triggerFlow();
  };

  const travelSeconds = ((NODES.length - 1) * STEP_MS) / 1000;
  const holdPoint = travelSeconds / (HOLD_MS / 1000);
  const validPulse = pulse !== null && pulse.centers.length === NODES.length;

  return (
    <div className={cx('liquid-glass-card rounded-[24px] p-5', className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)]">
            <Workflow size={16} className="text-[var(--accent)]" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            How a state update flows
          </h3>
        </div>
        <span className={MICRO_LABEL}>Interactive</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <div className="liquid-glass-inset flex h-14 min-w-[78px] items-center justify-center rounded-2xl px-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={count}
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="glass-accent-text font-mono text-3xl font-extrabold tabular-nums"
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => bump(-1)}
            className={TRACE_BUTTON}
            aria-label="Decrement count"
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => bump(1)}
            className={TRACE_BUTTON}
            aria-label="Increment count"
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>
        <span className="ml-auto hidden font-mono text-[11px] text-slate-500 sm:block dark:text-slate-400">
          {'// click to trace the flow'}
        </span>
      </div>

      <div className="mt-5">
        <div ref={flowRef} className="relative">
          <div className="flex items-center overflow-x-clip py-1">
            {NODES.map((node, i) => {
              const accent = ACCENTS[node.accent];
              const active = activePhase === i;
              return (
                <Fragment key={node.label}>
                  {i > 0 && (
                    <div className="h-px min-w-[10px] flex-1 bg-gradient-to-r from-slate-900/[0.08] via-slate-900/[0.2] to-slate-900/[0.08] dark:from-white/[0.06] dark:via-white/[0.18] dark:to-white/[0.06]" />
                  )}
                  <motion.div
                    ref={(el) => {
                      nodeRefs.current[i] = el;
                    }}
                    animate={{ scale: active ? 1.05 : 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    className={cx(
                      'relative z-10 shrink-0 rounded-xl border px-2.5 py-2 font-mono text-[11px] font-semibold whitespace-nowrap transition-[border-color,background-color,color,box-shadow] duration-300',
                      active
                        ? accent.active
                        : 'border-slate-900/[0.08] bg-slate-900/[0.03] text-slate-600 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-300'
                    )}
                  >
                    {node.label}
                  </motion.div>
                </Fragment>
              );
            })}
          </div>

          {validPulse && pulse && (
            <motion.div
              key={pulse.id}
              className="pointer-events-none absolute left-0 top-1/2 z-20 h-2.5 w-2.5 rounded-full"
              style={{
                x: '-50%',
                y: '-50%',
                background: 'var(--accent)',
                boxShadow: '0 0 12px var(--accent-ring)',
              }}
              initial={{ left: pulse.centers[0], opacity: 1 }}
              animate={{ left: pulse.centers, opacity: [1, 1, 0] }}
              transition={{
                left: {
                  duration: travelSeconds,
                  times: TIMES,
                  ease: 'easeInOut',
                },
                opacity: {
                  duration: HOLD_MS / 1000,
                  times: [0, holdPoint, 1],
                  ease: 'linear',
                },
              }}
            />
          )}
        </div>

        <div className="mt-4 flex h-5 items-center" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {activePhase === null || !validPulse ? (
              <motion.span
                key="idle"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="font-mono text-[11px] text-slate-500 dark:text-slate-400"
              >
                Trigger +1 or -1 to trace the update path
              </motion.span>
            ) : (
              <motion.div
                key={activePhase}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: ACCENTS[NODES[activePhase].accent].dot,
                    boxShadow: `0 0 8px ${ACCENTS[NODES[activePhase].accent].dot}`,
                  }}
                />
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-200">
                  {CAPTIONS[activePhase]}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
