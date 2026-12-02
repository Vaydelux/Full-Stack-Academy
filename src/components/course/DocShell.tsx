import type { ReactNode } from 'react';
import Link from 'next/link';
import { AlertTriangle, BookOpenText, Search } from 'lucide-react';
import { DocHeaderControls, DocNavigation } from './DocNavigation';
import { InlineCodePlayground } from './InlineCodePlayground';
import { DynamicIsland } from '@/components/ui/DynamicIsland';
import { GlobalSpotlight } from '@/components/ui/GlobalSpotlight';
import {
  lessonMap,
  referenceCategories,
  TRACK_GROUPS,
  trackMap,
} from '@/lib/academy/curriculum';
import type { CurriculumLesson } from '@/lib/academy/types';
import type { AccessTopic } from '../../../scripts/curriculum-access.mjs';

export function DocShell({
  children,
  active,
  section = 'learn',
  activeCategory,
  catalog = [],
  showNavigation = true,
}: {
  children: ReactNode;
  active?: string;
  section?: 'learn' | 'reference';
  activeCategory?: string;
  catalog?: readonly AccessTopic<CurriculumLesson>[];
  showNavigation?: boolean;
}) {
  const current = active ? lessonMap.get(active) : undefined;
  const currentTopics = current
    ? catalog.filter(item => item.moduleId === current.moduleId)
    : [];

  const navLink =
    'block min-w-0 break-words rounded-xl px-2.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';
  const inactiveClass =
    ' text-slate-800 hover:bg-slate-900/[0.055] dark:text-slate-200 dark:hover:bg-white/[0.07]';
  const activeClass =
    ' bg-[var(--accent-soft)] font-semibold text-[var(--accent)] ring-1 ring-[var(--accent-soft-border)]';

  const headerNavLink =
    'inline-flex min-h-9 items-center rounded-full px-2.5 py-1 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-200 dark:hover:bg-white/[0.08] dark:hover:text-white';

  const navigation =
    section === 'reference' ? (
      <nav aria-label="Reference categories" className="space-y-1">
        <Link
          href="/reference"
          aria-current={activeCategory === 'all' ? 'page' : undefined}
          className={navLink + (activeCategory === 'all' ? activeClass : inactiveClass)}
        >
          All references
        </Link>
        {referenceCategories.map((category) => (
          <Link
            key={category}
            href={'/reference?category=' + encodeURIComponent(category)}
            aria-current={category === activeCategory ? 'true' : undefined}
            className={navLink + (category === activeCategory ? activeClass : inactiveClass)}
          >
            {category}
          </Link>
        ))}
      </nav>
    ) : (
      <nav aria-label="Curriculum sections" className="space-y-3">
        {current && (
          <div className="border-b border-slate-900/[0.08] pb-3 dark:border-white/[0.09]">
            <Link
              href={'/learn/track/' + current.trackId}
              className="glass-accent-text block px-2 text-xs font-semibold hover:underline"
            >
              {current.track}
            </Link>
            <h3 className="px-2 pt-1.5 text-sm font-bold tracking-[-0.01em] text-slate-950 dark:text-white">
              {current.module}
            </h3>
            <ul className="mt-2 space-y-1">
              {currentTopics.map((item) => (
                <li key={item.id}>
                  <Link
                    href={'/learn/' + item.id}
                    aria-current={item.id===active?'page':undefined}
                    className={navLink + (item.id === active ? activeClass : inactiveClass)}
                  >
                    <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {item.id} ·{' '}
                      {item.access === 'published'
                        ? 'Guided'
                        : item.access === 'reading'
                          ? 'Independent study'
                          : 'Planned'}
                    </span>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link href="/learn" className={navLink + inactiveClass}>
          All curriculum topics
        </Link>
        {TRACK_GROUPS.map((group) => (
          <details
            key={group.id}
            open={current ? group.trackIds.includes(current.trackId) : undefined}
            className="border-b border-slate-900/[0.08] pb-2 last:border-b-0 dark:border-white/[0.09]"
          >
            <summary className="cursor-pointer rounded-xl px-2 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-900/[0.04] dark:text-slate-100 dark:hover:bg-white/[0.05]">
              {group.name}
            </summary>
            <ul className="mt-1 space-y-1">
              {group.trackIds.map((id) => {
                const track = trackMap.get(id);
                return track ? (
                  <li key={id}>
                    <Link
                      href={'/learn/track/' + id}
                      className={
                        navLink + (id === current?.trackId ? activeClass : inactiveClass)
                      }
                    >
                      <span className="mr-1.5 font-mono text-[11px] opacity-65">{id}</span>
                      {track.title}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </details>
        ))}
      </nav>
    );

  const navigationTitle =
    section === 'reference' ? 'Reference categories' : 'Curriculum navigation';

  return (
    <div
      data-doc-shell
      className="academy-doc-shell h-dvh overflow-y-auto bg-transparent text-slate-900 dark:text-slate-100"
    >
      <a
        href="#doc-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-fg)]"
      >
        Skip to article
      </a>

      <header className="sticky top-2.5 z-30 mx-auto max-w-[1440px] px-3 sm:top-3 sm:px-6">
        <nav
          aria-label="Documentation navigation"
          className="liquid-glass-elevated flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[22px] px-3 py-2 sm:px-4 lg:flex-nowrap lg:rounded-full"
        >
          {/* Left: Academy Brand Mark */}
          <Link
            href="/"
            className="group inline-flex min-w-0 shrink-0 items-center gap-2.5 rounded-full py-0.5 pr-1 text-sm font-extrabold tracking-[-0.02em] text-slate-950 transition-colors hover:text-[var(--accent)] dark:text-white"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-transform duration-150 group-hover:scale-105 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
              <BookOpenText aria-hidden="true" size={16} />
            </span>
            <span className="truncate">Full-Stack Academy</span>
          </Link>

          {/* Center: iOS Dynamic Island */}
          <div className="order-3 flex w-full justify-center lg:order-2 lg:w-auto lg:flex-1">
            <DynamicIsland variant="course" />
          </div>

          {/* Right: Navigation Links & Controls */}
          <div className="order-2 flex min-w-0 flex-wrap items-center justify-end gap-x-1 gap-y-1 lg:order-3 lg:flex-nowrap">
            <div className="flex flex-wrap items-center gap-0.5">
              <Link href="/learn" className={headerNavLink}>
                Learn
              </Link>
              <Link href="/learn/projects" className={headerNavLink}>
                Practice
              </Link>
              <Link href="/learn/dashboard" className={headerNavLink}>
                Progress
              </Link>
              <Link href="/reference" className={headerNavLink}>
                Reference
              </Link>
              <Link
                href="/search"
                aria-label="Search academy"
                className={headerNavLink + ' gap-1'}
              >
                <Search size={15} aria-hidden="true" />
                <span className="hidden xl:inline">Search</span>
              </Link>
            </div>
            <DocHeaderControls />
          </div>
        </nav>
      </header>

      <GlobalSpotlight />

      <div
        className={
          showNavigation
            ? 'mx-auto grid max-w-[1440px] gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-8 lg:py-8'
            : 'mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:py-10'
        }
      >
        {showNavigation && (
          <DocNavigation
            key={`${section}:${active ?? activeCategory ?? ''}`}
            title={navigationTitle}
          >
            {navigation}
          </DocNavigation>
        )}
        <main
          id="doc-main"
          tabIndex={-1}
          className="academy-doc-main min-w-0 scroll-mt-32 break-words pb-20"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function DocSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="academy-doc-section mt-9 scroll-mt-32 border-t border-slate-900/[0.08] pt-7 dark:border-white/[0.09]"
    >
      <h2 className="mb-4 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
        {title}
      </h2>
      <div className="academy-doc-prose space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
        {children}
      </div>
    </section>
  );
}

export function CodeBlock({
  code,
  file,
  language,
}: {
  code: string;
  file?: string;
  language?: string;
}) {
  return <InlineCodePlayground code={code} file={file} language={language} />;
}

export function DocNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.09] p-4 text-sm leading-7 text-amber-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-md dark:border-amber-400/25 dark:bg-amber-400/[0.08] dark:text-amber-100 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      <AlertTriangle
        aria-hidden="true"
        className="mt-1 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
