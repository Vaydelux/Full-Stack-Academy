'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, Monitor, Moon, Search, Sun } from 'lucide-react';
import { useAcademyUI } from '@/lib/academy/ui-store';

export function DocHeaderControls() {
  const themeMode = useAcademyUI((s) => s.themeMode);
  const hydrated = useAcademyUI((s) => s.hydrated);
  const setSpotlightOpen = useAcademyUI((s) => s.setSpotlightOpen);
  const cycleTheme = useAcademyUI((s) => s.cycleTheme);

  const activeMode = hydrated ? themeMode : 'system';
  const themeLabel =
    activeMode === 'light'
      ? 'Appearance: Light (switch to Dark)'
      : activeMode === 'dark'
        ? 'Appearance: Dark (switch to System)'
        : 'Appearance: System (switch to Light)';

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={() => setSpotlightOpen(true)}
        aria-label="Open Spotlight search"
        title="Spotlight search (⌘K)"
        className="liquid-glass-pill inline-flex h-9 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-200 dark:hover:text-white"
      >
        <Search aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
        <kbd className="font-mono text-[10px] font-semibold leading-none opacity-80">
          ⌘K
        </kbd>
      </button>

      <button
        type="button"
        onClick={cycleTheme}
        aria-label={themeLabel}
        title={themeLabel}
        className="liquid-glass-pill inline-flex h-9 w-9 cursor-pointer items-center justify-center text-slate-700 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-200 dark:hover:text-white"
      >
        {activeMode === 'light' ? (
          <Sun aria-hidden="true" className="h-4 w-4 text-amber-500" />
        ) : activeMode === 'dark' ? (
          <Moon aria-hidden="true" className="h-4 w-4 text-indigo-300" />
        ) : (
          <Monitor aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
        )}
      </button>
    </div>
  );
}

export function DocNavigation({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();

  return (
    <aside aria-label={title} className="min-w-0 self-start lg:sticky lg:top-24">
      <div className="liquid-glass-card rounded-[22px] p-3 text-slate-900 lg:p-4 dark:text-slate-100">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2 text-left text-sm font-bold tracking-[-0.01em] transition-colors hover:bg-slate-900/[0.04] lg:hidden dark:hover:bg-white/[0.05]"
        >
          <span>{title}</span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        <h2 className="mb-3 hidden px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 lg:block dark:text-slate-400">
          {title}
        </h2>

        <div
          id={id}
          className={`${
            expanded ? 'mt-2 block' : 'hidden'
          } max-h-[44dvh] overflow-y-auto overscroll-contain lg:mt-0 lg:block lg:max-h-[calc(100dvh-10rem)]`}
        >
          {children}
        </div>
      </div>
    </aside>
  );
}
