'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { useAcademyUI } from '@/lib/academy/ui-store';

interface TocItem {
  id: string;
  text: string;
}

function slugifyHeading(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'heading';
}

export function OnThisPageToc({ activeKey }: { activeKey?: string }) {
  const lessonViewMode = useAcademyUI((s) => s.lessonViewMode);
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (lessonViewMode === 'deck') return;

    let observer: IntersectionObserver | null = null;
    const rafId = window.requestAnimationFrame(() => {
      const main = document.getElementById('doc-main');
      if (!main) {
        setItems([]);
        setActiveId('');
        return;
      }

      const usedIds = new Set<string>();
      const collected: TocItem[] = [];
      const observedElements: HTMLElement[] = [];

      const headings = main.querySelectorAll<HTMLElement>('h2');
      headings.forEach((el, idx) => {
        if (
          el.closest('[data-concept-lab]') ||
          el.closest('nav') ||
          el.closest('[aria-hidden="true"]') ||
          el.getAttribute('aria-hidden') === 'true' ||
          el.classList.contains('sr-only')
        ) {
          return;
        }

        const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (!text) return;

        let id = el.id.trim();
        if (!id || usedIds.has(id)) {
          const base = `section-${slugifyHeading(text)}-${idx}`;
          let candidate = base;
          let suffix = 1;
          while (
            usedIds.has(candidate) ||
            (document.getElementById(candidate) &&
              document.getElementById(candidate) !== el)
          ) {
            candidate = `${base}-${suffix++}`;
          }
          el.id = candidate;
          id = candidate;
        }

        usedIds.add(id);
        collected.push({ id, text });
        observedElements.push(el);
      });

      setItems(collected);
      if (collected.length < 2) {
        setActiveId(collected[0]?.id ?? '');
        return;
      }

      setActiveId(collected[0].id);

      if (typeof IntersectionObserver === 'undefined') return;

      const scroller = document.querySelector<HTMLElement>('[data-doc-shell]');
      const visibleIds = new Set<string>();

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const targetId = (entry.target as HTMLElement).id;
            if (!targetId) continue;
            if (entry.isIntersecting) {
              visibleIds.add(targetId);
            } else {
              visibleIds.delete(targetId);
            }
          }

          if (visibleIds.size > 0) {
            const firstVisible = collected.find((item) => visibleIds.has(item.id));
            if (firstVisible) {
              setActiveId(firstVisible.id);
              return;
            }
          }

          const rootTop = scroller ? scroller.getBoundingClientRect().top : 0;
          let fallbackId = collected[0].id;
          for (const el of observedElements) {
            if (el.getBoundingClientRect().top - rootTop <= 128) {
              fallbackId = el.id;
            } else {
              break;
            }
          }
          setActiveId(fallbackId);
        },
        {
          root: scroller ?? null,
          rootMargin: '-96px 0px -65% 0px',
          threshold: [0, 1],
        }
      );

      for (const el of observedElements) {
        observer.observe(el);
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [activeKey, lessonViewMode]);

  if (lessonViewMode === 'deck' || items.length < 2) {
    return null;
  }

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    setActiveId(id);

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scroller = document.querySelector<HTMLElement>('[data-doc-shell]');
    if (scroller) {
      const scrollerRect = scroller.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const top = Math.max(0, scroller.scrollTop + (targetRect.top - scrollerRect.top) - 96);
      scroller.scrollTo({
        top,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    } else {
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }

    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <aside
      aria-label="On this page"
      className="hidden xl:block self-start sticky top-24 w-[220px]"
    >
      <div className="max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain pr-1">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          On this page
        </p>
        <nav aria-label="Page sections">
          <ul className="border-l border-slate-900/[0.1] dark:border-white/[0.12]">
            {items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleLinkClick(event, item.id)}
                    className={`-ml-px block break-words border-l-2 py-1.5 pl-3 text-[13px] leading-[1.5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isActive
                        ? 'border-[var(--accent)] font-semibold text-slate-950 dark:text-white'
                        : 'border-transparent text-slate-600 hover:border-slate-400/60 hover:text-slate-950 dark:text-slate-400 dark:hover:border-white/30 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
