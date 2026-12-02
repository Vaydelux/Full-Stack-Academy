import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookMarked, ChevronDown, ExternalLink } from 'lucide-react';
import type { CurriculumLesson } from '@/lib/academy/types';
import type { AccessTopic } from '../../../scripts/curriculum-access.mjs';
import { curriculumNeighbors, curriculumPrerequisites } from '../../../scripts/curriculum-access.mjs';
import { readLessonReferences } from '@/lib/academy/reference-links-server';
import { safeReference } from '../../../scripts/reading-edition.mjs';

const accessLabel = {
  published: 'Published',
  reading: 'Independent study',
  planned: 'Planned · not available',
} as const;

export function CurriculumContext({
  lesson,
  catalog,
  manuscriptPrerequisites = [],
}: {
  lesson: CurriculumLesson;
  catalog: readonly AccessTopic<CurriculumLesson>[];
  manuscriptPrerequisites?: readonly string[];
}) {
  const prerequisites = curriculumPrerequisites(catalog, lesson.prerequisites, lesson.id);
  const advisory = curriculumPrerequisites(
    catalog,
    manuscriptPrerequisites.filter((id) => !lesson.prerequisites.includes(id)),
    lesson.id
  );
  const reference = safeReference(lesson.referenceUrl);
  const references = readLessonReferences(lesson.id);

  if (!reference && !prerequisites.length && !advisory.length && !references.length) return null;

  const prereqCount = prerequisites.length + advisory.length;
  const refCount = references.length + (reference ? 1 : 0);
  const metaParts: string[] = [];
  if (prereqCount > 0) {
    metaParts.push(`${prereqCount} ${prereqCount === 1 ? 'prereq' : 'prereqs'}`);
  }
  if (refCount > 0) {
    metaParts.push(`${refCount} ${refCount === 1 ? 'ref' : 'refs'}`);
  }

  return (
    <details className="group mt-3 rounded-2xl border border-slate-900/[0.08] bg-white/40 px-3.5 py-2.5 text-[13px] transition-colors hover:bg-white/60 dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:bg-white/[0.055]">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-slate-800 select-none dark:text-slate-200 [&::-webkit-details-marker]:hidden">
        <BookMarked size={14} aria-hidden="true" className="shrink-0 glass-accent-text" />
        <span className="truncate">Prerequisites &amp; official docs</span>
        {metaParts.length > 0 && (
          <span className="font-mono text-xs font-normal text-slate-600 dark:text-slate-400">
            · {metaParts.join(' · ')}
          </span>
        )}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className="ml-auto shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
        />
      </summary>

      <div className="mt-3 border-t border-slate-900/[0.07] pt-3 dark:border-white/[0.08]">
        {references.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Academy reference library
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm leading-[1.6]">
              {references.map((item) => (
                <li key={item.id}>
                  <Link
                    href={'/reference/' + item.id}
                    className="break-words font-medium glass-accent-text underline underline-offset-2"
                  >
                    {item.title}
                  </Link>{' '}
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    · {item.authored ? 'Authored draft' : 'Index only'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {prerequisites.length > 0 && (
          <ul className={(references.length > 0 ? 'mt-3.5 ' : '') + 'space-y-2 text-sm leading-[1.6]'}>
            {prerequisites.map((item) => (
              <li key={item.id} className="flex flex-wrap items-baseline gap-x-2">
                <Link
                  href={'/learn/' + item.id}
                  className="break-words font-medium glass-accent-text underline underline-offset-2"
                >
                  <span className="font-mono text-xs font-semibold sm:text-[13px]">{item.id}</span> ·{' '}
                  {item.title}
                </Link>
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {accessLabel[item.access]}
                </span>
              </li>
            ))}
          </ul>
        )}

        {advisory.length > 0 && (
          <div className="mt-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Suggested preparation from the manuscript
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm leading-[1.6]">
              {advisory.map((item) => (
                <li key={item.id}>
                  <Link
                    href={'/learn/' + item.id}
                    className="break-words font-medium glass-accent-text underline underline-offset-2"
                  >
                    <span className="font-mono text-xs font-semibold sm:text-[13px]">{item.id}</span>{' '}
                    · {item.title}
                  </Link>{' '}
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    · {accessLabel[item.access]}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
              Draft guidance only; not a completion requirement or editorial approval.
            </p>
          </div>
        )}

        {reference && (
          <a
            href={reference}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex items-center gap-1.5 break-words text-sm font-semibold leading-[1.6] glass-accent-text underline underline-offset-2"
          >
            <span>Official documentation for this topic (opens in a new tab)</span>
            <ExternalLink size={13} aria-hidden="true" className="shrink-0" />
          </a>
        )}

        <p className="mt-2.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
          These are curriculum references, not a record of completed prerequisites.
        </p>
      </div>
    </details>
  );
}

export function CurriculumContinuation({
  lesson,
  catalog,
  boundaryOnly = false,
}: {
  lesson: CurriculumLesson;
  catalog: readonly AccessTopic<CurriculumLesson>[];
  boundaryOnly?: boolean;
}) {
  const adjacent = curriculumNeighbors(catalog, lesson.id);
  // Published pages already have within-module published practice navigation.
  // Do not duplicate those links; show reading transitions and new modules only.
  const visible = (item: AccessTopic<CurriculumLesson> | null) =>
    boundaryOnly && item?.access === 'published' && item.moduleId === lesson.moduleId
      ? null
      : item;
  const previous = visible(adjacent.previous);
  const next = visible(adjacent.next);
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Continue curriculum"
      className="mt-10 grid min-w-0 gap-3 border-t border-slate-900/[0.09] pt-6 sm:grid-cols-2 dark:border-white/[0.11]"
    >
      {(
        [
          ['Previous topic', previous, 'prev'],
          ['Next topic', next, 'next'],
        ] as const
      ).map(
        ([label, item, direction]) =>
          item && (
            <Link
              key={direction}
              rel={direction}
              href={'/learn/' + item.id}
              className={
                'liquid-glass-card group min-w-0 break-words rounded-[22px] p-4 text-sm hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] ' +
                (direction === 'next' ? 'sm:col-start-2 sm:text-right' : '')
              }
            >
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400 ${
                  direction === 'next' ? 'sm:flex-row-reverse' : ''
                }`}
              >
                {direction === 'prev' ? (
                  <ArrowLeft size={13} aria-hidden="true" className="glass-accent-text" />
                ) : (
                  <ArrowRight size={13} aria-hidden="true" className="glass-accent-text" />
                )}
                <span>
                  {label} · {accessLabel[item.access]}
                </span>
              </span>
              <span className="mt-1.5 block text-[15px] font-bold text-slate-900 group-hover:glass-accent-text dark:text-slate-100">
                {item.title}
              </span>
              {item.moduleId !== lesson.moduleId && (
                <span className="mt-1 block font-mono text-xs text-slate-600 dark:text-slate-400">
                  Module {item.moduleId} · {item.module}
                </span>
              )}
            </Link>
          )
      )}
    </nav>
  );
}
