'use client';

import { useCallback, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Gauge,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Zap,
} from 'lucide-react';
import {
  AUTHORED_LESSONS,
  formatTime,
  generateWaveform,
  getChapterAtTime,
  getStepAtTime,
} from '@/lib/academy/authored-content';
import { useAcademy } from '@/lib/academy/store';

const BARS = 168;

const CHAPTER_THEMES = [
  {
    bar: 'var(--accent)',
    badge: 'glass-accent-pill',
  },
  {
    bar: '#6366f1',
    badge:
      'border border-indigo-500/30 bg-indigo-500/[0.11] text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/[0.14] dark:text-indigo-200',
  },
  {
    bar: '#10b981',
    badge:
      'border border-emerald-500/30 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.14] dark:text-emerald-200',
  },
  {
    bar: '#f59e0b',
    badge:
      'border border-amber-500/30 bg-amber-500/[0.12] text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/[0.14] dark:text-amber-200',
  },
] as const;

export default function TimelineScrubber() {
  const activeSampleId = useAcademy((s) => s.activeSampleId);
  const isPlaying = useAcademy((s) => s.isPlaying);
  const currentTime = useAcademy((s) => s.currentTime);
  const speed = useAcademy((s) => s.speed);
  const hijacked = useAcademy((s) => s.hijacked);
  const togglePlay = useAcademy((s) => s.togglePlay);
  const seek = useAcademy((s) => s.seek);
  const cycleSpeed = useAcademy((s) => s.cycleSpeed);
  const play = useAcademy((s) => s.play);

  const sample = AUTHORED_LESSONS[activeSampleId] ?? AUTHORED_LESSONS['06.01.01'];

  const barRefs = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const bars = useMemo(() => generateWaveform(sample, BARS), [sample]);
  const progress = currentTime / sample.duration;
  const step = getStepAtTime(sample, currentTime);
  const chapter = getChapterAtTime(sample, currentTime);

  const chapterIndexForTime = useCallback(
    (t: number) => {
      let idx = 0;
      for (let i = 0; i < sample.chapters.length; i++) {
        if (t >= sample.chapters[i].t) idx = i;
      }
      return idx % CHAPTER_THEMES.length;
    },
    [sample.chapters]
  );

  const activeChapterTheme = CHAPTER_THEMES[chapterIndexForTime(currentTime)];

  const seekFromEvent = useCallback(
    (clientX: number) => {
      const el = barRefs.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      seek(ratio * sample.duration);
    },
    [seek, sample.duration]
  );

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    try {
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch {
      /* ignore */
    }
    seekFromEvent(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (draggingRef.current) seekFromEvent(e.clientX);
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section
      aria-label="Lesson timeline"
      className="relative shrink-0 border-t border-slate-900/[0.08] bg-white/75 backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#0d1220]/80"
    >
      <div
        className="pointer-events-none absolute inset-x-0 -top-px h-px opacity-60"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--accent) 50%, transparent 100%)',
        }}
      />

      <div className="space-y-2.5 px-3.5 py-3 sm:px-4">
        <div className="flex min-h-6 items-center gap-2 text-[11px]">
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${activeChapterTheme.badge}`}
          >
            {chapter.label}
          </span>
          <motion.span
            key={step.id}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="min-w-0 flex-1 truncate text-slate-600 dark:text-slate-300"
          >
            {step.copy}
          </motion.span>

          {hijacked && (
            <span className="hidden items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/[0.12] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-800 sm:flex dark:border-amber-400/30 dark:text-amber-200">
              <Zap className="h-3 w-3" aria-hidden="true" />
              Manual edit
            </span>
          )}

          <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
            <span className="glass-accent-text font-semibold">
              {formatTime(currentTime)}
            </span>
            {' / '}
            {formatTime(sample.duration)}
          </span>
        </div>

        {/* Waveform */}
        <div
          ref={barRefs}
          role="slider"
          aria-label="Seek lesson timeline"
          aria-valuemin={0}
          aria-valuemax={sample.duration}
          aria-valuenow={Math.round(currentTime)}
          aria-valuetext={`${formatTime(currentTime)} — ${step.title}`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="group relative flex h-10 cursor-pointer touch-none items-end gap-px"
        >
          {bars.map((v, i) => {
            const barT = (i / BARS) * sample.duration;
            const played = barT <= currentTime;
            const barColor = CHAPTER_THEMES[chapterIndexForTime(barT)].bar;
            return (
              <div
                key={i}
                className="flex-1 rounded-full transition-[height,background-color] duration-150"
                style={{
                  height: `${Math.max(14, v * 100)}%`,
                  background: played ? barColor : 'rgba(148,163,184,0.26)',
                  opacity: played ? 0.92 : 0.85,
                }}
              />
            );
          })}

          {sample.chapters.slice(1).map((c) => (
            <div
              key={c.t}
              className="pointer-events-none absolute -top-0.5 h-1.5 w-1.5 -translate-x-1/2 rotate-45 border border-slate-400 bg-white dark:border-white/40 dark:bg-[#0d1220]"
              style={{ left: `${(c.t / sample.duration) * 100}%` }}
              title={c.label}
            />
          ))}

          <div
            className="pointer-events-none absolute -top-1 bottom-[-2px]"
            style={{ left: `${progress * 100}%` }}
          >
            <div
              className={`h-[calc(100%+6px)] w-[2px] -translate-x-1/2 rounded-full ${
                isPlaying ? 'nl-playhead' : ''
              }`}
              style={{
                background: 'var(--accent)',
                boxShadow: '0 0 10px var(--accent-ring)',
              }}
            />
            <div
              className="absolute -top-1 left-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-white dark:border-[#0d1220]"
              style={{
                background: 'var(--accent)',
                boxShadow: '0 0 10px var(--accent-ring)',
              }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
            className="liquid-glass-btn-primary relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => seek(currentTime - 5)}
            aria-label="Back 5 seconds"
            className="liquid-glass-pill flex h-7 w-7 cursor-pointer items-center justify-center text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              seek(currentTime + 5);
              play();
            }}
            aria-label="Forward 5 seconds"
            className="liquid-glass-pill flex h-7 w-7 cursor-pointer items-center justify-center text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={cycleSpeed}
            aria-label={`Playback speed ${speed}x`}
            className="liquid-glass-pill flex h-7 cursor-pointer items-center gap-1 px-2.5 font-mono text-[11px] font-semibold text-slate-700 hover:text-[var(--accent)] dark:text-slate-200"
          >
            <Gauge className="h-3 w-3" aria-hidden="true" />
            {speed}x
          </button>

          <div className="mx-1 h-4 w-px bg-slate-900/[0.1] dark:bg-white/[0.1]" />

          <span className="hidden min-w-0 truncate text-[11px] text-slate-500 sm:block dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">{step.title}</span>
            <span className="mx-1.5 opacity-50">·</span>
            {sample.id}
          </span>

          <span className="ml-auto hidden font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500 md:inline dark:text-slate-500">
            Space play · [ / ] sample
          </span>
        </div>
      </div>
    </section>
  );
}
