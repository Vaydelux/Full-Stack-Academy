import { Terminal, Wrench } from 'lucide-react';
import { extractWrittenPractice } from '../../../scripts/reading-edition.mjs';
import { SupplementaryReviewPanel } from './SupplementaryReviewPanel';
import { OpenResponsePractice } from './OpenResponsePractice';
import { readingPractice } from '../../../scripts/reading-practice.mjs';
import { InlineCodePlayground } from './InlineCodePlayground';

export function ReadingPracticePanel({
  lessonId,
  group,
  source,
}: {
  lessonId: string;
  group: string;
  source?: string;
}) {
  const practice = readingPractice(lessonId, group);
  if (!practice) return null;
  const { questions, guide } = source
    ? extractWrittenPractice(source)
    : { questions: [], guide: '' };

  return (
    <section
      id="independent-practice"
      aria-label="Independent practice"
      className="liquid-glass-card mt-7 scroll-mt-32 min-w-0 rounded-[24px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <Wrench size={12} aria-hidden="true" />
          Independent practice
        </span>
      </div>

      <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100">
        Practice and check your understanding
      </h2>
      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
        {practice.note}
      </p>

      <SupplementaryReviewPanel lessonId={lessonId} />

      {questions.length > 0 && (
        <OpenResponsePractice key={lessonId} questions={questions} guide={guide} />
      )}

      <details className="liquid-glass-inset mt-5 rounded-[20px] p-4">
        <summary className="flex cursor-pointer list-item items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          <Terminal size={15} aria-hidden="true" className="mr-1.5 inline-block glass-accent-text" />
          Explore the original model or advanced verification exercise
        </summary>
        <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-400">
          Follow the environment requirements above. Some commands generate a plan or require isolated infrastructure; do not run them against shared services.
        </p>
        <InlineCodePlayground
          code={practice.command}
          file="Original exercise or plan"
          language="bash"
        />
        {practice.runCommand && (
          <>
            <p className="mt-3 text-xs font-semibold text-amber-800 dark:text-amber-300">
              Isolated hosted runner only:
            </p>
            <InlineCodePlayground
              code={practice.runCommand}
              file="Isolated hosted command"
              language="bash"
            />
          </>
        )}
        {practice.learnerCommand && (
          <>
            <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-slate-100">
              Test your edited exercise in the specified environment
            </h3>
            {practice.starter && (
              <p className="mt-2 break-all font-mono text-xs text-slate-700 dark:text-slate-300">
                Edit: {practice.starter}
              </p>
            )}
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {practice.learnerNote}
            </p>
            <InlineCodePlayground
              code={practice.learnerCommand}
              file="Trusted learner exercise"
              language="bash"
            />
          </>
        )}
        <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
          <li>Read the original acceptance instructions.</li>
          <li>Record a positive result and a negative result using synthetic data.</li>
          <li>Compare the result with the explanation and note what the example does not cover.</li>
        </ol>
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
          No command is executed by this page, and no completion credit is recorded.
        </p>
      </details>
    </section>
  );
}
