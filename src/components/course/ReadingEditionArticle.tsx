import type { ReactNode } from 'react';
import { CheckCircle2, FileCode2, ListTree } from 'lucide-react';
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
              className="break-all rounded-md border border-slate-900/[0.08] bg-slate-900/[0.05] px-1.5 py-0.5 font-mono text-[.88em] text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.08] dark:text-slate-100"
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
            'scroll-mt-32 ' +
            (block.level === 2
              ? 'mt-10 border-t border-slate-900/[0.09] pt-7 text-xl font-extrabold tracking-tight text-slate-950 dark:border-white/[0.11] dark:text-white'
              : 'mt-6 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100')
          }
        >
          <Inline text={block.text} />
        </Heading>
      );
    }
    case 'paragraph':
      return (
        <p className="whitespace-pre-line text-[15px] leading-8 text-slate-700 dark:text-slate-300">
          <Inline text={block.text} />
        </p>
      );
    case 'quote':
      return (
        <blockquote className="whitespace-pre-line rounded-r-2xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3.5 text-sm leading-7 text-slate-800 dark:text-slate-200">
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
            <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-slate-100">
              {block.title}
            </h2>
          )}
          <List
            className={
              block.ordered
                ? 'list-decimal space-y-2 pl-6 text-[15px] leading-8 marker:font-semibold marker:text-[var(--accent)]'
                : 'list-disc space-y-2 pl-6 text-[15px] leading-8 marker:text-[var(--accent)]'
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
          className="liquid-glass-card scroll-mt-32 rounded-[22px] p-4 sm:p-5"
        >
          <details open>
            <summary className="cursor-pointer list-none">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  <Inline text={block.title} />
                </h3>
                <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-slate-900/[0.08] bg-slate-900/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                  <FileCode2 size={11} aria-hidden="true" className="shrink-0" />
                  <span className="break-all">{block.file}</span>
                </span>
              </div>
            </summary>
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-xs leading-6 text-slate-800 dark:border-emerald-400/25 dark:bg-emerald-400/[0.08] dark:text-slate-200">
              <CheckCircle2
                size={15}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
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
          className="liquid-glass-card max-w-full overflow-x-auto rounded-[20px]"
        >
          <table className="w-full border-collapse text-left text-sm text-slate-800 dark:text-slate-200">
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
      className="academy-doc-prose mt-4 min-w-0 max-w-4xl space-y-5 break-words text-sm leading-7 text-slate-700 dark:text-slate-300"
    >
      <DocNotice>
        Independent study — follow the explanation, try the examples and use the practice section after the article. External infrastructure exercises are optional and should use disposable environments. Study marks are personal, not certification.
      </DocNotice>
      {outline.length > 0 && (
        <details className="liquid-glass-card rounded-[20px] p-4">
          <summary className="flex cursor-pointer list-item items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <ListTree size={15} aria-hidden="true" className="mr-1.5 inline-block glass-accent-text" />
            On this page ({outline.length} sections)
          </summary>
          <nav aria-label="Reading section outline" className="mt-3">
            <ol className="space-y-1">
              {outline.map((section) => (
                <li key={section.id} className={section.level > 2 ? 'pl-4' : ''}>
                  <a
                    href={'#' + section.id}
                    className="block rounded-xl px-2.5 py-1.5 text-sm font-medium glass-accent-text hover:bg-slate-900/[0.04] hover:underline dark:hover:bg-white/[0.06]"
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
