import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookMarked, ExternalLink, Hash } from 'lucide-react';
import { AUTHORED_REFERENCES } from '@/lib/academy/authored-content';
import { referenceMap } from '@/lib/academy/curriculum';
import { CodeBlock, DocNotice, DocSection, DocShell } from '@/components/course/DocShell';
import { readReferenceLessons } from '@/lib/academy/reference-links-server';
import { safeReference } from '../../../../scripts/reading-edition.mjs';
import { getPublicOrigin } from '@/lib/academy/site';

type ReferencePageProps = { params: Promise<{ referenceId: string }> };
const referenceById = new Map(AUTHORED_REFERENCES.map((ref) => [ref.id, ref]));

export function generateStaticParams() {
  return AUTHORED_REFERENCES.map((ref) => ({ referenceId: ref.id }));
}

export async function generateMetadata({ params }: ReferencePageProps): Promise<Metadata> {
  const { referenceId } = await params;
  const entry = referenceMap.get(referenceId);
  const authored = referenceById.get(referenceId);
  if (!entry) return { title: 'Reference not found', robots: { index: false } };
  return {
    title: `${authored?.heading ?? entry.title} | Developer Reference`,
    description: authored?.summary ?? `Indexed reference for ${entry.title}. Detailed documentation is not yet published.`,
    robots: { index: Boolean(authored), follow: true },
    alternates: authored && getPublicOrigin() ? { canonical: `/reference/${referenceId}` } : undefined,
  };
}

export default async function ReferencePage({ params }: ReferencePageProps) {
  const { referenceId } = await params;
  const entry = referenceMap.get(referenceId);
  if (!entry) notFound();
  const authored = referenceById.get(referenceId);
  const related = readReferenceLessons(referenceId);
  const official = authored ? safeReference(authored.canonicalUrl) : null;

  const jumpLinks = [
    ['syntax', 'Syntax'],
    ['parameters', 'Parameters'],
    ['returns', 'Return value'],
    ['minimal', 'Minimal example'],
    ['production', 'Production example'],
    ['mistakes', 'Common mistakes'],
    ['security', 'Security and performance'],
    ['related', 'Related lessons'],
  ] as const;

  return (
    <DocShell section="reference" activeCategory={entry.category}>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link href="/reference" className="transition-colors hover:text-[var(--accent)] hover:underline">Reference library</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/reference?category=${encodeURIComponent(entry.category)}`} className="transition-colors hover:text-[var(--accent)] hover:underline">
          {entry.category}
        </Link>
      </nav>

      {/* Apple Developer Documentation Liquid Glass Header */}
      <header className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
            <BookMarked aria-hidden="true" size={12} />
            {entry.category}
          </span>
          {authored && (
            <>
              <span className="liquid-glass-pill px-3 py-1 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                {authored.majorVersion}
              </span>
              <span className="liquid-glass-pill px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                {authored.status}
              </span>
            </>
          )}
        </div>

        <h1 className="mt-4 break-words text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          {authored?.heading ?? entry.title}
        </h1>

        {!authored ? (
          <div className="mt-6 space-y-5">
            <DocNotice>
              <strong>Indexed reference — not published yet.</strong> This entry is a topic placeholder, not a completed API reference. Syntax, examples, and version-specific behavior have not been reviewed.
            </DocNotice>
            <Link
              href="/reference"
              className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold glass-accent-text"
            >
              <ArrowLeft aria-hidden="true" size={14} />
              Return to the reference index
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              {authored.summary}
            </p>
            <div className="mt-5">
              <DocNotice>
                Authored draft. Examples are illustrative and may require local setup; this page is not a runtime qualification receipt.
              </DocNotice>
            </div>
          </>
        )}
      </header>

      {authored && (
        <>
          {/* Quick-Jump Pill Grid */}
          <details open className="liquid-glass-card mt-6 rounded-[24px] p-5">
            <summary className="cursor-pointer text-sm font-bold text-slate-900 dark:text-white">
              On this page
            </summary>
            <nav aria-label="On this page" className="mt-3.5">
              <ul className="flex flex-wrap gap-2 text-xs font-semibold">
                {jumpLinks.map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="liquid-glass-pill inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 glass-accent-text hover:underline"
                    >
                      <Hash aria-hidden="true" size={12} className="opacity-70" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>

          <div className="mt-6 space-y-5 [&_.academy-doc-section]:mt-0 [&_.academy-doc-section]:border-t-0 [&_.academy-doc-section]:pt-0">
            <div className="liquid-glass-card rounded-[24px] p-5 sm:p-6">
              <DocSection id="syntax" title="Syntax">
                <CodeBlock code={authored.syntax} />
              </DocSection>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="liquid-glass-card min-w-0 rounded-[24px] p-5 sm:p-6">
                <DocSection id="parameters" title="Parameters">
                  <p>{authored.parameters}</p>
                </DocSection>
              </div>
              <div className="liquid-glass-card min-w-0 rounded-[24px] p-5 sm:p-6">
                <DocSection id="returns" title="Return value">
                  <p>{authored.returns}</p>
                </DocSection>
              </div>
            </div>

            <div className="liquid-glass-card rounded-[24px] p-5 sm:p-6">
              <DocSection id="minimal" title="Minimal example">
                <CodeBlock code={authored.minimalExample} file={`example.${authored.lang}`} />
              </DocSection>
            </div>

            <div className="liquid-glass-card rounded-[24px] p-5 sm:p-6">
              <DocSection id="production" title="Production example">
                <CodeBlock code={authored.productionExample} file={`production.${authored.lang}`} />
              </DocSection>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="liquid-glass-card min-w-0 rounded-[24px] p-5 sm:p-6">
                <DocSection id="mistakes" title="Common mistakes">
                  <ul className="list-disc space-y-2.5 pl-5">
                    {authored.commonMistakes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </DocSection>
              </div>

              <div className="liquid-glass-card min-w-0 rounded-[24px] p-5 sm:p-6">
                <DocSection id="security" title="Security and performance notes">
                  <ul className="list-disc space-y-2.5 pl-5">
                    {authored.securityPerformanceNotes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </DocSection>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Related Lessons & Official Source */}
      <div className="liquid-glass-card mt-6 rounded-[24px] p-5 sm:p-6 [&_.academy-doc-section]:mt-0 [&_.academy-doc-section]:border-t-0 [&_.academy-doc-section]:pt-0">
        <DocSection id="related" title="Related lessons and official source">
          {related.length ? (
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {related.map((item) => (
                <li key={item.id} className="liquid-glass-inset min-w-0 rounded-2xl p-3.5">
                  <Link
                    href={'/learn/' + item.id}
                    className="glass-accent-text block break-words text-sm font-semibold underline-offset-2 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <span className="mt-1 block font-mono text-xs text-slate-500 dark:text-slate-400">
                    {item.id} · {item.access === 'published' ? 'Published' : item.access === 'reading' ? 'Reading · lab pending' : 'Planned'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No explicit lesson cross-reference has been authored yet.</p>
          )}
          {official && (
            <a
              href={official}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-btn-secondary mt-4 inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold glass-accent-text"
            >
              Official documentation (opens in a new tab)
              <ExternalLink aria-hidden="true" size={14} />
            </a>
          )}
        </DocSection>
      </div>
    </DocShell>
  );
}
