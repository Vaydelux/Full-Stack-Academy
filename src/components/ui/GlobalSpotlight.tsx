'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Code2,
  Compass,
  CornerDownLeft,
  FileText,
  FolderKanban,
  Layers,
  Monitor,
  Moon,
  Search,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { lessons, references, tracks } from '@/lib/academy/curriculum';
import { useAcademyUI, WALLPAPERS } from '@/lib/academy/ui-store';

type SpotlightGroupId = 'actions' | 'tracks' | 'topics' | 'references';

interface SpotlightItem {
  id: string;
  group: SpotlightGroupId;
  title: string;
  subtitle: string;
  keywords: string;
  badge?: string;
  swatch?: string;
  icon: ReactNode;
  onSelect: () => void;
}

const GROUP_LABELS: Record<SpotlightGroupId, string> = {
  actions: 'Quick Actions',
  tracks: 'Tracks',
  topics: 'Curriculum Topics',
  references: 'Technical References',
};

const GROUP_ORDER: readonly SpotlightGroupId[] = [
  'actions',
  'tracks',
  'topics',
  'references',
];

function matchesTokens(haystack: string, tokens: readonly string[]): boolean {
  if (tokens.length === 0) return true;
  const lower = haystack.toLowerCase();
  return tokens.every((token) => lower.includes(token));
}

function scoreMatch(primary: string, idText: string, query: string): number {
  const p = primary.toLowerCase();
  const idLower = idText.toLowerCase();
  if (idLower === query || p === query) return 100;
  if (idLower.startsWith(query) || p.startsWith(query)) return 60;
  if (p.includes(query)) return 30;
  return 10;
}

function SpotlightPanel({ onClose }: { onClose: (restoreFocus?: boolean) => void }) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const themeMode = useAcademyUI((s) => s.themeMode);
  const resolvedTheme = useAcademyUI((s) => s.resolvedTheme);
  const wallpaper = useAcademyUI((s) => s.wallpaper);
  const lessonViewMode = useAcademyUI((s) => s.lessonViewMode);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      onClose(false);
      router.push(href);
    },
    [onClose, router]
  );

  const quickActions = useMemo<SpotlightItem[]>(() => {
    const isScroll = lessonViewMode === 'scroll';

    const baseActions: SpotlightItem[] = [
      {
        id: 'action-theme-light',
        group: 'actions',
        title: 'Switch to Light Mode',
        subtitle: 'Bright frosted Liquid Glass appearance',
        keywords: 'theme appearance light bright day mode',
        badge: themeMode === 'light' ? 'Active' : undefined,
        icon: <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />,
        onSelect: () => {
          useAcademyUI.getState().setThemeMode('light');
          onClose(true);
        },
      },
      {
        id: 'action-theme-dark',
        group: 'actions',
        title: 'Switch to Dark Mode',
        subtitle: 'Obsidian optical Liquid Glass appearance',
        keywords: 'theme appearance dark night mode',
        badge: themeMode === 'dark' ? 'Active' : undefined,
        icon: <Moon className="h-4 w-4 text-indigo-400" aria-hidden="true" />,
        onSelect: () => {
          useAcademyUI.getState().setThemeMode('dark');
          onClose(true);
        },
      },
      {
        id: 'action-theme-system',
        group: 'actions',
        title: 'Use System Appearance',
        subtitle: 'Follow your operating system light or dark preference',
        keywords: 'theme appearance system auto os mode',
        badge: themeMode === 'system' ? 'Active' : undefined,
        icon: <Monitor className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />,
        onSelect: () => {
          useAcademyUI.getState().setThemeMode('system');
          onClose(true);
        },
      },
      {
        id: 'action-toggle-lesson-view',
        group: 'actions',
        title: isScroll ? 'Switch to Focus Deck View' : 'Switch to Scroll View',
        subtitle: isScroll
          ? 'Step through lessons one focused glass card at a time'
          : 'Read full lessons continuously in editorial scroll view',
        keywords: 'toggle scroll focus deck lesson view mode reading layout',
        badge: isScroll ? 'Scroll' : 'Focus Deck',
        icon: <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />,
        onSelect: () => {
          const ui = useAcademyUI.getState();
          ui.setLessonViewMode(ui.lessonViewMode === 'scroll' ? 'deck' : 'scroll');
          onClose(true);
        },
      },
      {
        id: 'action-focus-sprint',
        group: 'actions',
        title: 'Start 25m Focus Sprint',
        subtitle: 'Launch a 25-minute deep study timer in Dynamic Island',
        keywords: 'focus sprint timer pomodoro 25m study session island',
        badge: '25m',
        icon: <Timer className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />,
        onSelect: () => {
          const ui = useAcademyUI.getState();
          ui.setFocusDuration(25);
          if (!useAcademyUI.getState().focusTimer.running) {
            useAcademyUI.getState().toggleFocusTimer();
          }
          onClose(true);
        },
      },
      {
        id: 'action-open-workspace',
        group: 'actions',
        title: 'Open Coding Workspace',
        subtitle: 'Interactive editor, live preview & visualizers',
        keywords: 'open coding workspace ide sandbox editor lab',
        badge: '/workspace',
        icon: <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />,
        onSelect: () => navigate('/workspace'),
      },
      {
        id: 'action-open-dashboard',
        group: 'actions',
        title: 'Open Progress Dashboard',
        subtitle: 'Track completed modules, streaks & study plan',
        keywords: 'open progress dashboard stats analytics streak plan',
        badge: 'Dashboard',
        icon: <BarChart3 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />,
        onSelect: () => navigate('/learn/dashboard'),
      },
      {
        id: 'action-open-projects',
        group: 'actions',
        title: 'Open Practice Projects',
        subtitle: 'Hands-on vertical apps and release labs',
        keywords: 'open practice projects labs portfolio exercises',
        badge: 'Projects',
        icon: <FolderKanban className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />,
        onSelect: () => navigate('/learn/projects'),
      },
    ];

    const wallpaperActions: SpotlightItem[] = WALLPAPERS.map((wp) => ({
      id: `action-wallpaper-${wp.id}`,
      group: 'actions',
      title: `Wallpaper: ${wp.label}`,
      subtitle: wp.tagline,
      keywords: `change wallpaper theme background backdrop ${wp.id} ${wp.label} ${wp.tagline}`,
      badge: wallpaper === wp.id ? 'Active' : undefined,
      swatch: resolvedTheme === 'dark' ? wp.swatchDark : wp.swatchLight,
      icon: null,
      onSelect: () => {
        useAcademyUI.getState().setWallpaper(wp.id);
        onClose(true);
      },
    }));

    return [...baseActions, ...wallpaperActions];
  }, [lessonViewMode, navigate, onClose, resolvedTheme, themeMode, wallpaper]);

  const { flatItems, groupedItems, totalMatches } = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];

    const matchedActions = trimmed
      ? quickActions.filter((action) =>
          matchesTokens(`${action.title} ${action.subtitle} ${action.keywords}`, tokens)
        )
      : quickActions;

    const matchedTracks = (
      trimmed
        ? tracks
            .filter((t) =>
              matchesTokens(`${t.id} ${t.title} ${t.level} ${t.outcome}`, tokens)
            )
            .sort(
              (a, b) =>
                scoreMatch(b.title, b.id, trimmed) - scoreMatch(a.title, a.id, trimmed)
            )
            .slice(0, 8)
        : tracks.slice(0, 4)
    ).map<SpotlightItem>((track) => ({
      id: `track-${track.id}`,
      group: 'tracks',
      title: `Track ${track.id} · ${track.title}`,
      subtitle: track.outcome,
      keywords: `${track.id} ${track.title}`,
      badge: track.level,
      icon: <Compass className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />,
      onSelect: () => navigate(`/learn/track/${track.id}`),
    }));

    const matchedTopics = (
      trimmed
        ? lessons
            .filter((l) =>
              matchesTokens(`${l.id} ${l.title} ${l.module} ${l.track}`, tokens)
            )
            .sort(
              (a, b) =>
                scoreMatch(b.title, b.id, trimmed) - scoreMatch(a.title, a.id, trimmed)
            )
            .slice(0, 16)
        : lessons.slice(0, 6)
    ).map<SpotlightItem>((lesson) => ({
      id: `topic-${lesson.id}`,
      group: 'topics',
      title: `${lesson.id} · ${lesson.title}`,
      subtitle: `${lesson.track} / ${lesson.module}`,
      keywords: `${lesson.id} ${lesson.title}`,
      badge: `${lesson.estimatedMinutes}m`,
      icon: <FileText className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />,
      onSelect: () => navigate(`/learn/${lesson.id}`),
    }));

    const matchedRefs = (
      trimmed
        ? references
            .filter((r) =>
              matchesTokens(`${r.title} ${r.category} ${r.slug} ${r.id}`, tokens)
            )
            .sort(
              (a, b) =>
                scoreMatch(b.title, b.slug, trimmed) - scoreMatch(a.title, a.slug, trimmed)
            )
            .slice(0, 12)
        : references.slice(0, 4)
    ).map<SpotlightItem>((ref) => ({
      id: `ref-${ref.id}`,
      group: 'references',
      title: ref.title,
      subtitle: `${ref.category} · ${ref.slug}`,
      keywords: `${ref.title} ${ref.category}`,
      badge: ref.category,
      icon: <BookOpen className="h-4 w-4 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />,
      onSelect: () => navigate(`/reference/${ref.id}`),
    }));

    const grouped: Record<SpotlightGroupId, SpotlightItem[]> = {
      actions: matchedActions,
      tracks: matchedTracks,
      topics: matchedTopics,
      references: matchedRefs,
    };

    const flat: SpotlightItem[] = [];
    for (const group of GROUP_ORDER) {
      flat.push(...grouped[group]);
    }

    return {
      flatItems: flat,
      groupedItems: grouped,
      totalMatches: flat.length,
    };
  }, [navigate, query, quickActions]);

  const safeActiveIndex =
    totalMatches > 0 ? Math.min(activeIndex, totalMatches - 1) : -1;
  const activeItem = safeActiveIndex >= 0 ? flatItems[safeActiveIndex] : undefined;

  useEffect(() => {
    if (!activeItem) return;
    const el = itemRefs.current.get(activeItem.id);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeItem]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose(true);
      return;
    }

    if (totalMatches === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalMatches);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + totalMatches) % totalMatches);
    } else if (event.key === 'Enter' && activeItem) {
      event.preventDefault();
      activeItem.onSelect();
    }
  };

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    flatItems.forEach((item, idx) => map.set(item.id, idx));
    return map;
  }, [flatItems]);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
      onClick={() => onClose(true)}
      className="fixed inset-0 z-[110] flex items-start justify-center bg-slate-950/35 px-3 pt-[7vh] backdrop-blur-md dark:bg-black/60 sm:px-4 sm:pt-[11vh]"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight search"
        onClick={(e) => e.stopPropagation()}
        initial={prefersReducedMotion ? false : { opacity: 0, y: -14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 440, damping: 34 }
        }
        className="liquid-glass-popover flex max-h-[min(80dvh,640px)] w-full max-w-[min(94vw,640px)] flex-col overflow-hidden rounded-[28px] text-slate-900 dark:text-slate-100"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-slate-900/[0.08] px-4 py-3.5 dark:border-white/[0.09]">
          <Search
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-[var(--accent)]"
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeItem ? `spotlight-opt-${activeItem.id}` : undefined}
            aria-label="Search tracks, 889 curriculum topics, 303 technical references, and quick actions"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search 889 topics, 303 references, 28 tracks & actions…"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="shrink-0 cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => onClose(true)}
            aria-label="Close Spotlight search"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results List */}
        <div
          id={listboxId}
          role="listbox"
          aria-label="Spotlight search results"
          className="min-h-0 flex-1 overflow-y-auto p-2.5"
        >
          {totalMatches === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <div className="liquid-glass-inset mb-3 flex h-11 w-11 items-center justify-center rounded-2xl text-slate-400">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                No matches for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                Try a topic ID like 06.01.01, a technology name like Zod or PostgreSQL, or an
                action like Dark Mode.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  Clear search
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(query.trim())}`)}
                  className="liquid-glass-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  Full search page
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {GROUP_ORDER.map((groupId) => {
                const items = groupedItems[groupId];
                if (items.length === 0) return null;

                return (
                  <div key={groupId} role="group" aria-label={GROUP_LABELS[groupId]}>
                    <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      <span>{GROUP_LABELS[groupId]}</span>
                      <span className="font-mono tabular-nums opacity-75">
                        {!query.trim() && groupId === 'tracks'
                          ? `${tracks.length} total`
                          : !query.trim() && groupId === 'topics'
                            ? `${lessons.length} total`
                            : !query.trim() && groupId === 'references'
                              ? `${references.length} total`
                              : items.length}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      {items.map((item) => {
                        const flatIdx = indexById.get(item.id) ?? -1;
                        const isSelected = flatIdx === safeActiveIndex;

                        return (
                          <button
                            key={item.id}
                            id={`spotlight-opt-${item.id}`}
                            ref={(node) => {
                              if (node) itemRefs.current.set(item.id, node);
                              else itemRefs.current.delete(item.id);
                            }}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => {
                              if (flatIdx >= 0) setActiveIndex(flatIdx);
                            }}
                            onClick={item.onSelect}
                            className={`flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                              isSelected
                                ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent-border,var(--accent-soft-border))]'
                                : 'hover:bg-slate-900/[0.045] dark:hover:bg-white/[0.055]'
                            }`}
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.07]">
                              {item.swatch ? (
                                <span
                                  aria-hidden="true"
                                  style={{ background: item.swatch }}
                                  className="h-5 w-5 rounded-full ring-1 ring-black/15 dark:ring-white/20"
                                />
                              ) : (
                                item.icon
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[13px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-slate-100">
                                {item.title}
                              </div>
                              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {item.subtitle}
                              </div>
                            </div>

                            {item.badge ? (
                              <span
                                className={`hidden max-w-[110px] shrink-0 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${
                                  item.badge === 'Active'
                                    ? 'glass-accent-pill'
                                    : 'border border-slate-900/[0.08] bg-slate-900/[0.045] text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300'
                                }`}
                              >
                                {item.badge}
                              </span>
                            ) : null}

                            {isSelected && (
                              <CornerDownLeft
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Keyboard Hints Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-900/[0.08] bg-slate-900/[0.025] px-4 py-2.5 text-[11px] text-slate-500 dark:border-white/[0.09] dark:bg-white/[0.025] dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-900/12 bg-white/70 px-1 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-200">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-900/12 bg-white/70 px-1 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-200">
                ↵
              </kbd>
              Open
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-900/12 bg-white/70 px-1 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-200">
                Esc
              </kbd>
              Close
            </span>
          </div>

          <span className="hidden shrink-0 font-mono text-[10px] tabular-nums opacity-80 sm:inline">
            {lessons.length} topics · {references.length} refs
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

const emptySubscribe = () => () => {};
const clientMounted = () => true;
const serverMounted = () => false;

export function GlobalSpotlight() {
  const mounted = useSyncExternalStore(emptySubscribe, clientMounted, serverMounted);
  const spotlightOpen = useAcademyUI((s) => s.spotlightOpen);
  const setSpotlightOpen = useAcademyUI((s) => s.setSpotlightOpen);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(
    (restoreFocus = true) => {
      setSpotlightOpen(false);
      if (restoreFocus && previouslyFocusedRef.current) {
        const target = previouslyFocusedRef.current;
        previouslyFocusedRef.current = null;
        window.requestAnimationFrame(() => {
          if (target.isConnected) target.focus();
        });
      } else {
        previouslyFocusedRef.current = null;
      }
    },
    [setSpotlightOpen]
  );

  // Global Cmd+K / Ctrl+K shortcut and Escape close
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const ui = useAcademyUI.getState();

        // Avoid colliding with another open modal dialog (e.g. workspace modal)
        if (!ui.spotlightOpen) {
          const otherModalOpen = document.querySelector('[role="dialog"][aria-modal="true"]');
          if (otherModalOpen) return;
        }

        event.preventDefault();
        if (ui.spotlightOpen) {
          handleClose(true);
        } else {
          previouslyFocusedRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          if (ui.islandExpanded) ui.setIslandExpanded(false);
          ui.setSpotlightOpen(true);
        }
        return;
      }

      if (event.key === 'Escape' && useAcademyUI.getState().spotlightOpen) {
        event.preventDefault();
        handleClose(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {spotlightOpen && <SpotlightPanel key="global-spotlight-panel" onClose={handleClose} />}
    </AnimatePresence>,
    document.body
  );
}
