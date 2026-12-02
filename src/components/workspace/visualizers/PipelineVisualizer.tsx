'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Workflow } from 'lucide-react';
import type { MentalFlowStep } from '@/lib/academy/types';

const ACCENTS = {
  cyan: {
    active:
      'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[0_6px_20px_var(--accent-soft)]',
    dot: 'var(--accent)',
  },
  violet: {
    active:
      'border-indigo-500/45 bg-indigo-500/[0.12] text-indigo-700 shadow-[0_6px_20px_rgba(99,102,241,0.18)] dark:border-indigo-400/45 dark:bg-indigo-400/[0.15] dark:text-indigo-200',
    dot: '#6366f1',
  },
  emerald: {
    active:
      'border-emerald-500/45 bg-emerald-500/[0.12] text-emerald-700 shadow-[0_6px_20px_rgba(16,185,129,0.18)] dark:border-emerald-400/45 dark:bg-emerald-400/[0.15] dark:text-emerald-300',
    dot: '#10b981',
  },
} as const;

const STEP_MS = 450;

export default function PipelineVisualizer({
  title = 'Mental model flow',
  steps,
}: {
  title?: string;
  steps: MentalFlowStep[];
}) {
  const [activePhase, setActivePhase] = useState<number | null>(null);
  const [pulse, setPulse] = useState<{ id: number; centers: number[] } | null>(null);
  const flowRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => clearTimeout(t));
  }, []);

  const triggerFlow = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];

    const container = flowRef.current;
    if (!container || steps.length < 2) return;
    const bounds = container.getBoundingClientRect();
    const centers: number[] = [];
    for (let i = 0; i < steps.length; i++) {
      const el = nodeRefs.current[i];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      centers.push(rect.left - bounds.left + rect.width / 2);
    }

    setPulse({ id: Date.now(), centers });
    steps.forEach((_, i) => {
      timers.current.push(setTimeout(() => setActivePhase(i), i * STEP_MS));
    });
    timers.current.push(
      setTimeout(() => setActivePhase(null), steps.length * STEP_MS + 1800)
    );
  };

  const times = steps.map((_, i) => (steps.length > 1 ? i / (steps.length - 1) : 0));
  const travelSeconds = Math.max(0.4, ((steps.length - 1) * STEP_MS) / 1000);
  const validPulse = pulse !== null && pulse.centers.length === steps.length;

  return (
    <div className="liquid-glass-card rounded-[24px] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)]">
            <Workflow size={16} className="text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Interactive boundary trace
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={triggerFlow}
          className="glass-accent-pill flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-all hover:brightness-105 active:scale-95"
        >
          <Play size={12} aria-hidden="true" />
          Trace flow
        </button>
      </div>

      <div className="mt-5">
        <div ref={flowRef} className="relative">
          <div className="flex flex-wrap items-center gap-y-2 py-1 sm:flex-nowrap">
            {steps.map((node, i) => {
              const accent = ACCENTS[node.accent];
              const active = activePhase === i;
              return (
                <Fragment key={node.label}>
                  {i > 0 && (
                    <div className="hidden h-px min-w-[10px] flex-1 bg-gradient-to-r from-slate-900/[0.08] via-slate-900/[0.2] to-slate-900/[0.08] sm:block dark:from-white/[0.06] dark:via-white/[0.18] dark:to-white/[0.06]" />
                  )}
                  <motion.button
                    type="button"
                    ref={(el) => {
                      nodeRefs.current[i] = el;
                    }}
                    onClick={() => setActivePhase(i)}
                    animate={{ scale: active ? 1.04 : 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    className={`relative z-10 shrink-0 cursor-pointer rounded-xl border px-3 py-2 font-mono text-[11px] font-semibold whitespace-nowrap transition-all duration-300 ${
                      active
                        ? accent.active
                        : 'border-slate-900/[0.08] bg-slate-900/[0.03] text-slate-700 hover:border-slate-900/[0.16] dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/[0.18]'
                    }`}
                  >
                    {node.label}
                  </motion.button>
                </Fragment>
              );
            })}
          </div>

          {validPulse && pulse && (
            <motion.div
              key={pulse.id}
              className="pointer-events-none absolute left-0 top-1/2 z-20 hidden h-2.5 w-2.5 rounded-full sm:block"
              style={{
                x: '-50%',
                y: '-50%',
                background: 'var(--accent)',
                boxShadow: '0 0 12px var(--accent-ring)',
              }}
              initial={{ left: pulse.centers[0], opacity: 1 }}
              animate={{ left: pulse.centers, opacity: [1, 1, 0] }}
              transition={{
                left: { duration: travelSeconds, times, ease: 'easeInOut' },
                opacity: {
                  duration: travelSeconds + 0.6,
                  times: [0, 0.85, 1],
                  ease: 'linear',
                },
              }}
            />
          )}
        </div>

        <div className="mt-4 flex min-h-6 items-center" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {activePhase === null ? (
              <motion.span
                key="idle"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="font-mono text-[11px] text-slate-500 dark:text-slate-400"
              >
                Click &ldquo;Trace flow&rdquo; or select any node to inspect its role
              </motion.span>
            ) : (
              <motion.div
                key={activePhase}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-2"
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: ACCENTS[steps[activePhase].accent].dot,
                    boxShadow: `0 0 8px ${ACCENTS[steps[activePhase].accent].dot}`,
                  }}
                />
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-200">
                  {steps[activePhase].caption}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
