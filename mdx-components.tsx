import type { MDXComponents } from 'mdx/types';
import { isValidElement, type ComponentProps } from 'react';
import { InlineCodePlayground } from './src/components/course/InlineCodePlayground';

function HeadingTwo(props: ComponentProps<'h2'>) {
  return (
    <h2
      {...props}
      className="mb-4 mt-10 scroll-mt-32 border-t border-slate-900/[0.09] pt-7 text-xl font-extrabold tracking-tight text-slate-950 dark:border-white/[0.11] dark:text-white"
    />
  );
}

function HeadingThree(props: ComponentProps<'h3'>) {
  return (
    <h3
      {...props}
      className="mb-2 mt-6 scroll-mt-32 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
    />
  );
}

function Paragraph(props: ComponentProps<'p'>) {
  return (
    <p
      {...props}
      className="my-4 text-[15px] leading-8 text-slate-700 dark:text-slate-300"
    />
  );
}

function List(props: ComponentProps<'ul'>) {
  return (
    <ul
      {...props}
      className="my-4 list-disc space-y-2 pl-6 text-[15px] leading-8 text-slate-700 marker:text-[var(--accent)] dark:text-slate-300"
    />
  );
}

function OrderedList(props: ComponentProps<'ol'>) {
  return (
    <ol
      {...props}
      className="my-4 list-decimal space-y-2 pl-6 text-[15px] leading-8 text-slate-700 marker:font-semibold marker:text-[var(--accent)] dark:text-slate-300"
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
          className="p-4 font-mono text-xs leading-6 sm:text-[13px]"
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
        className="w-full border-collapse text-left text-sm text-slate-800 dark:text-slate-200 [&_td]:border-t [&_td]:border-slate-900/[0.08] [&_td]:p-3.5 dark:[&_td]:border-white/10 [&_th]:bg-slate-900/[0.03] [&_th]:p-3.5 [&_th]:font-bold dark:[&_th]:bg-white/[0.05]"
      />
    </div>
  );
}

function Blockquote(props: ComponentProps<'blockquote'>) {
  return (
    <blockquote
      {...props}
      className="my-5 rounded-r-2xl border-l-4 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3.5 text-sm leading-7 text-slate-800 dark:text-slate-200"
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
    pre: Pre,
    table: Table,
    blockquote: Blockquote,
    ...components,
  };
}
