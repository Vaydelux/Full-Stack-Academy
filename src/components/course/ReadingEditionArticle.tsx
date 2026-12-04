import type { ReactNode } from 'react';
import { CheckCircle2, ChevronDown, FileCode2, ListTree } from 'lucide-react';
import { DocNotice } from './DocShell';
import { InlineCodePlayground } from './InlineCodePlayground';
import { ReadingQuickCheck } from './ReadingQuickCheck';
import { inlineTokens, parseReading } from '../../../scripts/reading-edition.mjs';
import { readingOutline, type AnchoredReadingBlock } from '../../../scripts/reading-navigation.mjs';

// Text and allowlisted HTTPS links only. Do not execute MDX, spread source props,
// import draft components, use raw HTML, or connect this reader to learner credit.
function Inline({ text }: { text: string }) {
  return (
    <>
      {inlineTokens(text).map((token, index) => {
        if (token.kind === 'strong') {
          return (
            <strong key={index} className="font-semibold text-slate-950 dark:text-white">
              {token.text}
            </strong>
          );
        }
        if (token.kind === 'emphasis') return <em key={index}>{token.text}</em>;
        if (token.kind === 'code') {
          return (
            <code
              key={index}
              className="break-all rounded-md bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[13px] font-medium text-slate-900 dark:bg-white/[0.10] dark:text-sky-200"
            >
              {token.text}
            </code>
          );
        }
        if (token.kind === 'link') {
          return (
            <a
              key={index}
              href={token.href}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all font-medium glass-accent-text underline underline-offset-2 hover:opacity-80"
            >
              {token.text}
            </a>
          );
        }
        return <span key={index}>{token.text}</span>;
      })}
    </>
  );
}

function ReadingElement({ block }: { block: AnchoredReadingBlock }): ReactNode {
  switch (block.kind) {
    case 'heading': {
      const Heading = block.level === 2 ? 'h2' : block.level === 3 ? 'h3' : 'h4';
      return (
        <Heading
          id={block.anchor}
          className={
            'scroll-mt-28 ' +
            (block.level === 2
              ? 'mt-10 border-t border-slate-900/[0.08] pt-7 text-[1.35rem] font-bold leading-[1.35] tracking-[-0.02em] text-slate-950 dark:border-white/[0.10] dark:text-white'
              : 'mt-7 text-[1.0625rem] font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-100')
          }
        >
          <Inline text={block.text} />
        </Heading>
      );
    }
    case 'paragraph':
      return (
        <p className="whitespace-pre-line text-base leading-[1.72] text-slate-800 dark:text-slate-200">
          <Inline text={block.text} />
        </p>
      );
    case 'quote':
      return (
        <blockquote className="whitespace-pre-line rounded-r-2xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3.5 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
          <Inline text={block.text} />
        </blockquote>
      );
    case 'code':
      return (
        <InlineCodePlayground
          code={block.text}
          language={block.language}
          file={block.language ? 'Code example · ' + block.language : undefined}
        />
      );
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <div className="min-w-0">
          {block.title && (
            <h2 className="mb-3 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
              {block.title}
            </h2>
          )}
          <List
            className={
              block.ordered
                ? 'list-decimal space-y-2.5 pl-6 text-base leading-[1.72] text-slate-800 marker:font-semibold marker:text-[var(--accent)] dark:text-slate-200'
                : 'list-disc space-y-2.5 pl-6 text-base leading-[1.72] text-slate-800 marker:text-[var(--accent)] dark:text-slate-200'
            }
          >
            {block.items.map((item, i) => (
              <li key={i}>
                <Inline text={item} />
              </li>
            ))}
          </List>
        </div>
      );
    }
    case 'step':
      return (
        <section
          id={block.anchor}
          className="liquid-glass-card scroll-mt-28 rounded-[14px] p-4 sm:p-5"
        >
          <details open>
            <summary className="cursor-pointer list-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
                  <Inline text={block.title} />
                </h3>
                <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-slate-900/[0.08] bg-slate-900/[0.04] px-2.5 py-0.5 font-mono text-xs text-slate-700 sm:text-[13px] dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                  <FileCode2 size={12} aria-hidden="true" className="shrink-0" />
                  <span className="break-all">{block.file}</span>
                </span>
              </div>
            </summary>
            <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-sm leading-[1.65] text-slate-800 sm:text-[15px] dark:border-emerald-400/25 dark:bg-emerald-400/[0.08] dark:text-slate-200">
              <CheckCircle2
                size={16}
                aria-hidden="true"
                className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <p className="min-w-0">
                <strong className="text-slate-950 dark:text-white">Expected result: </strong>
                <Inline text={block.expected} />
              </p>
            </div>
          </details>
        </section>
      );
    case 'quiz':
      return (
        <ReadingQuickCheck
          question={block.question}
          choices={block.choices}
          answer={block.answer}
          explanation={block.explanation}
          misconception={block.misconception}
        />
      );
    case 'table':
      return (
        <div
          role="region"
          aria-label="Reading edition table"
          tabIndex={0}
          className="liquid-glass-card max-w-full overflow-x-auto rounded-[14px]"
        >
          <table className="w-full border-collapse text-left text-sm leading-6 text-slate-800 sm:text-[15px] dark:text-slate-200">
            <thead>
              <tr className="bg-slate-900/[0.03] dark:bg-white/[0.05]">
                {block.headers.map((cell, i) => (
                  <th scope="col" key={i} className="p-3.5 font-bold">
                    <Inline text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className="border-t border-slate-900/[0.08] p-3.5 align-top dark:border-white/10"
                    >
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function ReadingEditionArticle({
  source,
  title,
}: {
  source: string;
  title: string;
}) {
  const { blocks, outline } = readingOutline(parseReading(source), title);
  return (
    <article
      aria-label="Reading edition article"
      className="academy-doc-prose mt-4 min-w-0 max-w-4xl space-y-5 break-words text-base leading-[1.72] text-slate-800 dark:text-slate-200"
    >
      <DocNotice>
        Independent study — follow the explanation, try the examples and use the practice section after the article. External infrastructure exercises are optional and should use disposable environments. Study marks are personal, not certification.
      </DocNotice>
      {outline.length > 0 && (
        <details className="group rounded-2xl border border-slate-900/[0.08] bg-white/40 px-3.5 py-2.5 text-[13px] transition-colors hover:bg-white/60 xl:hidden dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:bg-white/[0.055]">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-slate-800 select-none dark:text-slate-200 [&::-webkit-details-marker]:hidden">
            <ListTree size={14} aria-hidden="true" className="shrink-0 glass-accent-text" />
            <span>On this page</span>
            <span className="font-mono text-xs font-normal text-slate-600 dark:text-slate-400">
              · {outline.length} sections
            </span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className="ml-auto shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
            />
          </summary>
          <nav
            aria-label="Reading section outline"
            className="mt-3 border-t border-slate-900/[0.07] pt-3 dark:border-white/[0.08]"
          >
            <ol className="space-y-1">
              {outline.map((section) => (
                <li key={section.id} className={section.level > 2 ? 'pl-4' : ''}>
                  <a
                    href={'#' + section.id}
                    className="block rounded-xl px-2.5 py-1.5 text-sm font-medium leading-[1.55] glass-accent-text hover:bg-slate-900/[0.04] hover:underline dark:hover:bg-white/[0.06]"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </details>
      )}
      {blocks.map((block, index) => (
        <ReadingElement key={index} block={block} />
      ))}
    </article>
  );
}
