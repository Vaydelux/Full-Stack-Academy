import type { MDXComponents } from 'mdx/types';
import { isValidElement, type ComponentProps, type ReactNode } from 'react';
import { InlineCodePlayground } from './src/components/course/InlineCodePlayground';

function extractHeadingText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractHeadingText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractHeadingText(node.props.children);
  }
  return '';
}

function slugifyHeading(children: ReactNode): string | undefined {
  const slug = extractHeadingText(children)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return slug || undefined;
}

function HeadingTwo({ id, children, ...props }: ComponentProps<'h2'>) {
  const resolvedId = id ?? slugifyHeading(children);
  return (
    <h2
      {...props}
      id={resolvedId}
      className="mb-4 mt-10 scroll-mt-28 border-t border-slate-900/[0.08] pt-7 text-[1.35rem] font-bold tracking-[-0.02em] leading-[1.35] text-slate-950 dark:border-white/[0.10] dark:text-white"
    >
      {children}
    </h2>
  );
}

function HeadingThree({ id, children, ...props }: ComponentProps<'h3'>) {
  const resolvedId = id ?? slugifyHeading(children);
  return (
    <h3
      {...props}
      id={resolvedId}
      className="mb-2.5 mt-7 scroll-mt-28 text-[1.0625rem] font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-100"
    >
      {children}
    </h3>
  );
}

function Paragraph(props: ComponentProps<'p'>) {
  return (
    <p
      {...props}
      className="my-4 text-base leading-[1.72] text-slate-800 dark:text-slate-200"
    />
  );
}

function List(props: ComponentProps<'ul'>) {
  return (
    <ul
      {...props}
      className="my-4 list-disc space-y-2.5 pl-6 text-base leading-[1.72] text-slate-800 marker:text-[var(--accent)] dark:text-slate-200"
    />
  );
}

function OrderedList(props: ComponentProps<'ol'>) {
  return (
    <ol
      {...props}
      className="my-4 list-decimal space-y-2.5 pl-6 text-base leading-[1.72] text-slate-800 marker:font-semibold marker:text-[var(--accent)] dark:text-slate-200"
    />
  );
}

function InlineCode({ className, ...props }: ComponentProps<'code'>) {
  const isCodeBlock = typeof className === 'string' && /\blanguage-/.test(className);
  return (
    <code
      {...props}
      className={
        isCodeBlock
          ? className
          : [
              'rounded-md bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[13px] font-medium text-slate-900 dark:bg-white/[0.10] dark:text-sky-200',
              className,
            ]
              .filter(Boolean)
              .join(' ')
      }
    />
  );
}

function Pre(props: ComponentProps<'pre'>) {
  const child = props.children;
  if (isValidElement<{ children?: unknown; className?: string }>(child)) {
    const rawCode = typeof child.props.children === 'string' ? child.props.children : null;
    const langMatch =
      typeof child.props.className === 'string'
        ? child.props.className.match(/language-([a-z0-9_-]+)/i)
        : null;
    if (rawCode !== null) {
      return <InlineCodePlayground code={rawCode} language={langMatch?.[1]} />;
    }
  }

  return (
    <figure className="liquid-glass-code my-5 min-w-0 max-w-full overflow-hidden rounded-[20px] text-slate-100">
      <div
        role="group"
        tabIndex={0}
        aria-label="Code example"
        data-code-scroll
        className="max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
      >
        <pre
          {...props}
          tabIndex={undefined}
          aria-label={undefined}
          className="p-4 font-mono text-xs leading-6 sm:text-[13px] [&_code]:bg-transparent [&_code]:p-0 [&_code]:font-normal [&_code]:text-inherit"
        />
      </div>
    </figure>
  );
}

function Table(props: ComponentProps<'table'>) {
  return (
    <div
      role="region"
      aria-label="Lesson table"
      tabIndex={0}
      className="liquid-glass-card my-5 max-w-full overflow-x-auto rounded-[20px]"
    >
      <table
        {...props}
        className="w-full border-collapse text-left text-sm leading-6 text-slate-800 sm:text-[15px] dark:text-slate-200 [&_td]:border-t [&_td]:border-slate-900/[0.08] [&_td]:p-3.5 dark:[&_td]:border-white/10 [&_th]:bg-slate-900/[0.03] [&_th]:p-3.5 [&_th]:font-bold dark:[&_th]:bg-white/[0.05]"
      />
    </div>
  );
}

function Blockquote(props: ComponentProps<'blockquote'>) {
  return (
    <blockquote
      {...props}
      className="my-5 rounded-r-2xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3.5 text-base leading-[1.7] text-slate-800 dark:text-slate-200"
    />
  );
}

// Required by @next/mdx in the App Router. Content is trusted Git-reviewed MDX.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: HeadingTwo,
    h3: HeadingThree,
    p: Paragraph,
    ul: List,
    ol: OrderedList,
    code: InlineCode,
    pre: Pre,
    table: Table,
    blockquote: Blockquote,
    ...components,
  };
}
