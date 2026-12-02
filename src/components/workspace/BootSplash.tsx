'use client';

import { AnimatePresence, motion } from 'framer-motion';

const RING_GRADIENT_ID = 'academy-boot-glass-gradient';

export default function BootSplash({
  done,
  onSkip,
}: {
  done: boolean;
  onSkip?: () => void;
}) {
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          onClick={onSkip}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-slate-50/90 backdrop-blur-2xl dark:bg-slate-950/90"
          exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          <div className="liquid-glass-elevated relative flex h-28 w-28 items-center justify-center rounded-[2rem]">
            <motion.div
              className="absolute inset-2 rounded-[1.5rem] border border-dashed border-[var(--accent)]/35"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
            />
            <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <defs>
                <linearGradient
                  id={RING_GRADIENT_ID}
                  x1="8"
                  y1="4"
                  x2="56"
                  y2="60"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="var(--accent)" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <path
                d="M32 6 L55 19 L55 45 L32 58 L9 45 L9 19 Z"
                stroke={`url(#${RING_GRADIENT_ID})`}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M32 17 L45 24.5 L45 39.5 L32 47 L19 39.5 L19 24.5 Z"
                stroke={`url(#${RING_GRADIENT_ID})`}
                strokeWidth="1.75"
                strokeLinejoin="round"
                opacity="0.55"
              />
            </svg>
          </div>

          <h1 className="mt-7 text-sm font-semibold tracking-[0.28em] text-slate-900 dark:text-slate-100">
            FULL-STACK ACADEMY
          </h1>
          <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Interactive Engineering Studio
          </p>

          <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <motion.div
              className="h-full w-1/3 rounded-full bg-[var(--accent)]"
              initial={{ x: '-150%' }}
              animate={{ x: ['-150%', '350%'] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
