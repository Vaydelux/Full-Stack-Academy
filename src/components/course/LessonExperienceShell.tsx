'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  ListTree,
  ScrollText,
} from 'lucide-react';
import { GlassSegmentedControl } from '@/components/ui/GlassPrimitives';
import { useAcademyUI, type LessonViewMode } from '@/lib/academy/ui-store';

interface DeckChapter {
  index: number;
  title: string;
  anchorId?: string;
  elements: HTMLElement[];
}

function cleanTitle(raw: string | null | undefined, fallback: string): string {
  const normalized = (raw ?? '').replace(/\s+/g, ' ').trim();
  if (!normalized) return fallback;
  return normalized.length > 72 ? `${normalized.slice(0, 69)}…` : normalized;
}

function extractHeadingLabel(el: HTMLElement, fallback: string): string {
  if (el.tagName === 'H2' || el.tagName === 'H3') {
    return cleanTitle(el.textContent, fallback);
  }
  const heading = el.querySelector('h2, h3');
  if (heading?.textContent?.trim()) {
    return cleanTitle(heading.textContent, fallback);
  }
  const aria = el.getAttribute('aria-label');
  if (aria?.trim()) {
    return cleanTitle(aria, fallback);
  }
  return fallback;
}

function collectLogicalNodes(root: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];

  function walkContainer(container: HTMLElement) {
    for (const child of Array.from(container.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child.hasAttribute('data-deck-chrome')) continue;
      // Expand single structural article or explicit lesson-flow wrapper so chapters split cleanly inside it
      if (
        child.tagName === 'ARTICLE' ||
        child.hasAttribute('data-lesson-flow')
      ) {
        walkContainer(child);
      } else {
        out.push(child);
      }
    }
  }

  walkContainer(root);
  return out;
}

function buildDeckChapters(root: HTMLElement): DeckChapter[] {
  const nodes = collectLogicalNodes(root);
  if (nodes.length === 0) return [];

  const chapters: DeckChapter[] = [];

  const pushChapter = (title: string, anchorId: string | undefined, el: HTMLElement) => {
    chapters.push({
      index: chapters.length,
      title,
      anchorId,
      elements: [el],
    });
  };

  for (const el of nodes) {
    const tag = el.tagName;
    const isH2 = tag === 'H2';
    const isSection = tag === 'SECTION';
    const current = chapters[chapters.length - 1];

    if (isH2) {
      pushChapter(
        cleanTitle(el.textContent, `Section ${chapters.length + 1}`),
        el.id || undefined,
        el
      );
      continue;
    }

    if (isSection) {
      // Avoid creating an empty heading-only card if an H2 immediately precedes a section
      if (current && current.elements.length === 1 && current.elements[0].tagName === 'H2') {
        current.elements.push(el);
        if (!current.anchorId && el.id) current.anchorId = el.id;
        continue;
      }
      const label = extractHeadingLabel(el, `Section ${chapters.length + 1}`);
      pushChapter(label, el.id || undefined, el);
      continue;
    }

    if (!current) {
      pushChapter('Overview & Goals', el.id || undefined, el);
    } else {
      current.elements.push(el);
    }
  }

  // Merge tiny trailing non-section wrappers (e.g. standalone CTA div) into previous chapter if sensible
  if (chapters.length > 1) {
    const first = chapters[0];
    if (
      first.title === 'Overview & Goals' &&
      first.elements.length <= 2 &&
      first.elements.every((el) => el.tagName !== 'SECTION' && el.tagName !== 'H2')
    ) {
      const next = chapters[1];
      next.elements = [...first.elements, ...next.elements];
      chapters.shift();
      chapters.forEach((ch, idx) => {
        ch.index = idx;
      });
    }
  }

  return chapters;
}

const VIEW_OPTIONS: readonly {
  value: LessonViewMode;
  label: string;
  icon: ReactNode;
}[] = [
  { value: 'scroll', label: 'Scroll', icon: <ScrollText size={13} aria-hidden="true" /> },
  { value: 'deck', label: 'Focus Deck', icon: <Layers size={13} aria-hidden="true" /> },
];

export function LessonExperienceShell({
  lessonId,
  lessonTitle,
  estimatedMinutes,
  edition,
  children,
}: {
  lessonId: string;
  lessonTitle: string;
  estimatedMinutes?: number;
  edition: 'guided' | 'reading';
  children: ReactNode;
}) {
  const lessonViewMode = useAcademyUI((s) => s.lessonViewMode);
  const setLessonViewMode = useAcademyUI((s) => s.setLessonViewMode);
  const setIslandContext = useAcademyUI((s) => s.setIslandContext);
  const clearIslandContext = useAcademyUI((s) => s.clearIslandContext);

  const contentRef = useRef<HTMLDivElement | null>(null);
  const chaptersRef = useRef<DeckChapter[]>([]);

  const [chapterMeta, setChapterMeta] = useState<{ index: number; title: string; anchorId?: string }[]>([]);
  const [activeCard, setActiveCard] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollChapter, setScrollChapter] = useState<string>(lessonTitle);
  const [chaptersOpen, setChaptersOpen] = useState(false);

  const [prevLessonId, setPrevLessonId] = useState(lessonId);
  if (prevLessonId !== lessonId) {
    setPrevLessonId(lessonId);
    setActiveCard(0);
    setScrollProgress(0);
    setScrollChapter(lessonTitle);
    setChaptersOpen(false);
  }

  // Discover chapter partitions from rendered DOM without unmounting React subtrees
  const syncChapters = useCallback(() => {
    const root = contentRef.current;
    if (!root) return;
    const built = buildDeckChapters(root);
    chaptersRef.current = built;
    setChapterMeta(built.map(({ index, title, anchorId }) => ({ index, title, anchorId })));
    setActiveCard((prev) => (built.length === 0 ? 0 : Math.min(prev, built.length - 1)));
  }, []);

  useLayoutEffect(() => {
    syncChapters();
  }, [lessonId, syncChapters]);

  // Apply or clear DOM visibility partitioning for Focus Deck mode
  useLayoutEffect(() => {
    const chapters = chaptersRef.current;
    if (chapters.length === 0) return;

    if (lessonViewMode === 'deck') {
      chapters.forEach((chapter, idx) => {
        const visible = idx === activeCard;
        for (const el of chapter.elements) {
          el.hidden = !visible;
          el.setAttribute('data-deck-card', String(idx));
        }
      });
    } else {
      chapters.forEach((chapter) => {
        for (const el of chapter.elements) {
          el.hidden = false;
          el.removeAttribute('data-deck-card');
        }
      });
    }

    return () => {
      chaptersRef.current.forEach((chapter) => {
        for (const el of chapter.elements) {
          el.hidden = false;
          el.removeAttribute('data-deck-card');
        }
      });
    };
  }, [lessonViewMode, activeCard, chapterMeta.length]);

  // Scroll spy in Classic Scroll mode
  useEffect(() => {
    if (lessonViewMode !== 'scroll') return;
    const root = contentRef.current;
    if (!root) return;

    const scrollParent = root.closest<HTMLElement>('[data-doc-shell]');
    const target: HTMLElement | Window = scrollParent ?? window;

    let rafId = 0;
    const compute = () => {
      rafId = 0;
      let pct = 0;
      if (scrollParent) {
        const maxScroll = Math.max(1, scrollParent.scrollHeight - scrollParent.clientHeight);
        pct = Math.min(100, Math.max(0, Math.round((scrollParent.scrollTop / maxScroll) * 100)));
      } else {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      }
      setScrollProgress(pct);

      const headings = Array.from(root.querySelectorAll<HTMLElement>('h2'));
      let currentTitle = lessonTitle;
      for (const h of headings) {
        const rect = h.getBoundingClientRect();
        if (rect.top <= 165) {
          currentTitle = cleanTitle(h.textContent, lessonTitle);
        } else {
          break;
        }
      }
      setScrollChapter(currentTitle);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(compute);
      }
    };

    compute();
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lessonViewMode, lessonId, lessonTitle]);

  // Stream live lesson progress to the Dynamic Island
  const totalCards = Math.max(1, chapterMeta.length);
  const deckProgress = Math.round(((activeCard + 1) / totalCards) * 100);
  const currentProgress = lessonViewMode === 'deck' ? deckProgress : scrollProgress;
  const activeChapterTitle =
    lessonViewMode === 'deck'
      ? (chapterMeta[activeCard]?.title ?? lessonTitle)
      : scrollChapter;
  const stepLabel =
    lessonViewMode === 'deck'
      ? `Card ${activeCard + 1} of ${totalCards}`
      : `${currentProgress}% read`;

  useEffect(() => {
    setIslandContext({
      active: true,
      lessonId,
      lessonTitle,
      chapterTitle: activeChapterTitle,
      progressPct: currentProgress,
      stepLabel,
    });
  }, [lessonId, lessonTitle, activeChapterTitle, currentProgress, stepLabel, setIslandContext]);

  useEffect(() => {
    return () => {
      clearIslandContext();
    };
  }, [clearIslandContext]);

  // Keyboard navigation in Focus Deck mode
  useEffect(() => {
    if (lessonViewMode !== 'deck' || chapterMeta.length <= 1) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          tag === 'BUTTON' ||
          target.isContentEditable
        ) {
          return;
        }
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveCard((c) => Math.min(chapterMeta.length - 1, c + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveCard((c) => Math.max(0, c - 1));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lessonViewMode, chapterMeta.length]);

  // Jump automatically to the right Focus Deck card if a hash link targets an element inside it
  useEffect(() => {
    if (lessonViewMode !== 'deck') return;
    function syncHash() {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      const el = document.getElementById(hash);
      if (!el) return;
      const idx = chaptersRef.current.findIndex((ch) =>
        ch.elements.some((node) => node === el || node.contains(el))
      );
      if (idx >= 0) {
        setActiveCard(idx);
      }
    }
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [lessonViewMode]);

  function jumpToChapter(index: number) {
    setChaptersOpen(false);
    const chapter = chaptersRef.current[index];
    if (!chapter) return;

    if (lessonViewMode === 'deck') {
      setActiveCard(index);
      contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      chapter.elements[0]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function goToCard(nextIndex: number) {
    const clamped = Math.min(Math.max(0, nextIndex), Math.max(0, chapterMeta.length - 1));
    setActiveCard(clamped);
    contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  return (
    <div className="mt-6 min-w-0">
      {/* Sticky Translucent Liquid Glass Lesson Control Strip */}
      <div
        data-deck-chrome
        className="liquid-glass sticky top-14 z-20 mb-6 rounded-[22px] px-3.5 py-2.5 sm:px-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <GlassSegmentedControl
              options={VIEW_OPTIONS}
              value={lessonViewMode}
              onChange={(mode) => {
                syncChapters();
                setLessonViewMode(mode);
              }}
              ariaLabel="Lesson reading mode"
              layoutId={`lesson-view-mode-${lessonId}`}
              size="sm"
            />

            {estimatedMinutes ? (
              <span className="liquid-glass-pill hidden items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 sm:inline-flex dark:text-slate-200">
                <Clock size={11} aria-hidden="true" className="glass-accent-text" />
                ~{estimatedMinutes} min
              </span>
            ) : null}

            <span className="glass-accent-pill hidden items-center gap-1 px-2.5 py-1 text-[11px] font-semibold md:inline-flex">
              <BookOpen size={11} aria-hidden="true" />
              {edition === 'guided' ? 'Guided' : 'Reading'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live Progress Bar & Pill */}
            <div className="flex items-center gap-2">
              <div
                aria-hidden="true"
                className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-slate-900/10 sm:block dark:bg-white/12"
              >
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${Math.max(4, currentProgress)}%` }}
                />
              </div>
              <span className="font-mono text-xs font-bold tabular-nums glass-accent-text">
                {currentProgress}%
              </span>
            </div>

            {/* Chapters Quick Jump */}
            {chapterMeta.length > 1 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    syncChapters();
                    setChaptersOpen((v) => !v);
                  }}
                  aria-expanded={chaptersOpen}
                  className="liquid-glass-pill inline-flex min-h-8 items-center gap-1.5 px-3 py-1 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <ListTree size={13} aria-hidden="true" className="glass-accent-text" />
                  <span>Chapters</span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    {chapterMeta.length}
                  </span>
                </button>

                {chaptersOpen && (
                  <div className="liquid-glass-elevated absolute right-0 top-10 z-30 w-72 max-w-[calc(100vw-2rem)] rounded-[20px] p-2">
                    <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Jump to chapter
                    </p>
                    <ol className="max-h-64 space-y-0.5 overflow-y-auto">
                      {chapterMeta.map((ch) => {
                        const isActive = lessonViewMode === 'deck' && ch.index === activeCard;
                        return (
                          <li key={ch.index}>
                            <button
                              type="button"
                              onClick={() => jumpToChapter(ch.index)}
                              className={`flex w-full items-baseline gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                                isActive
                                  ? 'glass-accent-pill rounded-xl font-bold'
                                  : 'text-slate-700 hover:bg-slate-900/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.08]'
                              }`}
                            >
                              <span className="font-mono text-[10px] opacity-70">
                                {String(ch.index + 1).padStart(2, '0')}
                              </span>
                              <span className="min-w-0 flex-1 truncate">{ch.title}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Focus Deck Navigator */}
      {lessonViewMode === 'deck' && chapterMeta.length > 1 && (
        <div
          data-deck-chrome
          className="liquid-glass-elevated mb-5 rounded-[22px] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider glass-accent-text">
                Focus Deck · Card {activeCard + 1} of {chapterMeta.length}
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">
                {chapterMeta[activeCard]?.title ?? lessonTitle}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeCard <= 0}
                onClick={() => goToCard(activeCard - 1)}
                className="liquid-glass-btn-secondary inline-flex min-h-9 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft size={14} aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                disabled={activeCard >= chapterMeta.length - 1}
                onClick={() => goToCard(activeCard + 1)}
                className="liquid-glass-btn-primary inline-flex min-h-9 items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                Next card
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Clickable Progress Dots */}
          <div
            role="tablist"
            aria-label="Lesson deck cards"
            className="mt-3.5 flex flex-wrap items-center gap-1.5"
          >
            {chapterMeta.map((ch) => {
              const current = ch.index === activeCard;
              const visited = ch.index < activeCard;
              return (
                <button
                  key={ch.index}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  aria-label={`Card ${ch.index + 1}: ${ch.title}`}
                  title={`${ch.index + 1}. ${ch.title}`}
                  onClick={() => goToCard(ch.index)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    current
                      ? 'w-7 bg-[var(--accent)]'
                      : visited
                        ? 'w-2.5 bg-emerald-500/70 hover:bg-emerald-500'
                        : 'w-2.5 bg-slate-900/15 hover:bg-slate-900/30 dark:bg-white/20 dark:hover:bg-white/40'
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Lesson Content Body (React subtrees stay mounted across scroll <-> deck!) */}
      <div
        ref={contentRef}
        className={`min-w-0 transition-opacity duration-200 ${
          lessonViewMode === 'deck'
            ? 'liquid-glass-card rounded-[26px] p-5 sm:p-7'
            : ''
        }`}
      >
        {children}
      </div>

      {/* Bottom Focus Deck Navigator */}
      {lessonViewMode === 'deck' && chapterMeta.length > 1 && (
        <div
          data-deck-chrome
          className="liquid-glass mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] p-3.5 sm:px-5"
        >
          <button
            type="button"
            disabled={activeCard <= 0}
            onClick={() => goToCard(activeCard - 1)}
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-40"
          >
            <ChevronLeft size={14} aria-hidden="true" />
            Previous card
          </button>

          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {activeCard + 1} / {chapterMeta.length} · Use ← / → keys
          </span>

          {activeCard < chapterMeta.length - 1 ? (
            <button
              type="button"
              onClick={() => goToCard(activeCard + 1)}
              className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
            >
              Next: {cleanTitle(chapterMeta[activeCard + 1]?.title, 'Continue')}
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLessonViewMode('scroll')}
              className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
            >
              Switch to full view
            </button>
          )}
        </div>
      )}
    </div>
  );
}
