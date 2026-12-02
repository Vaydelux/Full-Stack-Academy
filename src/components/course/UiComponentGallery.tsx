'use client';

import { useState, type FormEvent } from 'react';
import { Code2, Monitor, Moon, Smartphone, Sun } from 'lucide-react';
import { GlassBadge } from '@/components/ui/GlassPrimitives';

type Theme = 'light' | 'dark';
type PreviewWidth = 'desktop' | 'mobile';
type Example = 'buttons' | 'forms' | 'feedback';
type Tone = 'primary' | 'secondary' | 'danger';

const examples: { id: Example; title: string; description: string }[] = [
  { id: 'buttons', title: 'Button variants', description: 'Semantic actions, sizes and focus behavior' },
  { id: 'forms', title: 'Form validation', description: 'Labels, descriptions and meaningful errors' },
  { id: 'feedback', title: 'Status and disclosure', description: 'Persistent feedback and native disclosure controls' },
];

const sourceExamples: Record<Example, string> = {
  buttons: `<button type="button" className="liquid-glass-btn-primary rounded-full px-4 py-2 text-sm font-semibold">
  Save changes
</button>`,
  forms: `<label htmlFor="demo-email">Email address</label>
<input id="demo-email" type="email" aria-describedby="demo-email-help" />
<p id="demo-email-help">A valid email is required.</p>`,
  feedback: `<p role="status">Changes saved locally</p>
<details>
  <summary>What happens next?</summary>
  <p>The learner can inspect the accessible disclosure.</p>
</details>`,
};

export function UiComponentGallery() {
  const [theme, setTheme] = useState<Theme>('light');
  const [previewWidth, setPreviewWidth] = useState<PreviewWidth>('desktop');
  const [activeExample, setActiveExample] = useState<Example>('buttons');
  const [tone, setTone] = useState<Tone>('primary');
  const [notice, setNotice] = useState('No action yet');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showSource, setShowSource] = useState(false);

  const dark = theme === 'dark';
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const emailHasError = submitted && !emailIsValid;

  const toneStyles: Record<Tone, string> = {
    primary: 'liquid-glass-btn-primary',
    secondary: dark
      ? 'border border-white/15 bg-white/10 text-slate-50 hover:bg-white/15'
      : 'border border-slate-900/12 bg-slate-900/[0.06] text-slate-900 hover:bg-slate-900/[0.11]',
    danger: 'border border-rose-500/40 bg-rose-600 text-white shadow-sm hover:bg-rose-500',
  };
  const selectionBase = 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all';
  const stageBackdrop = dark
    ? 'bg-gradient-to-br from-[#070b18] via-[#0e1529] to-[#0a1020]'
    : 'bg-gradient-to-br from-[#e6f0ff] via-[#eef2ff] to-[#fdf1eb]';
  const stageSurface = dark
    ? 'border-white/12 bg-[#121622]/78 text-slate-100 shadow-[0_18px_44px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl'
    : 'border-slate-900/[0.09] bg-white/78 text-slate-900 shadow-[0_14px_36px_rgba(15,23,42,0.09),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl';
  const stageText = dark ? 'text-slate-300' : 'text-slate-600';

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setNotice(
      emailIsValid
        ? 'Form validated locally. Nothing was submitted to a server.'
        : 'Email needs a valid address before continuing.'
    );
  }

  return (
    <div className="space-y-6" data-gallery="ui-systems">
      {/* Liquid Glass Gallery Controls */}
      <section aria-label="Component gallery controls" className="liquid-glass-elevated grid gap-5 rounded-[26px] p-5 sm:grid-cols-2 sm:p-6">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Preview theme
          </legend>
          <div className="flex flex-wrap gap-2">
            {(['light', 'dark'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={theme === option}
                onClick={() => setTheme(option)}
                className={selectionBase + (theme === option ? ' liquid-glass-btn-primary' : ' liquid-glass-btn-secondary')}
              >
                {option === 'light' ? <Sun aria-hidden="true" size={14} /> : <Moon aria-hidden="true" size={14} />}
                {option === 'light' ? 'Light theme' : 'Dark theme'}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Preview width
          </legend>
          <div className="flex flex-wrap gap-2">
            {(['desktop', 'mobile'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={previewWidth === option}
                onClick={() => setPreviewWidth(option)}
                className={selectionBase + (previewWidth === option ? ' liquid-glass-btn-primary' : ' liquid-glass-btn-secondary')}
              >
                {option === 'desktop' ? <Monitor aria-hidden="true" size={14} /> : <Smartphone aria-hidden="true" size={14} />}
                {option === 'desktop' ? 'Desktop' : 'Mobile'}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0 sm:col-span-2">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Practice component
          </legend>
          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example.id}
                type="button"
                aria-pressed={activeExample === example.id}
                onClick={() => setActiveExample(example.id)}
                className={selectionBase + (activeExample === example.id ? ' liquid-glass-btn-primary' : ' liquid-glass-btn-secondary')}
              >
                {example.title}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      {/* Live Preview Stage */}
      <section aria-labelledby="gallery-stage-title" className="liquid-glass-card overflow-hidden rounded-[26px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/[0.08] px-5 py-4 dark:border-white/[0.09]">
          <div className="min-w-0">
            <h2 id="gallery-stage-title" className="text-base font-bold text-slate-950 dark:text-white">
              Live preview
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {examples.find((example) => example.id === activeExample)?.description}
            </p>
          </div>
          <GlassBadge tone="accent" dot>
            {previewWidth === 'mobile' ? '320px preview' : 'Responsive preview'}
          </GlassBadge>
        </div>

        <div className={'p-4 transition-colors duration-300 sm:p-7 ' + stageBackdrop}>
          <div
            className={
              'mx-auto min-w-0 rounded-[24px] border p-5 sm:p-6 ' +
              stageSurface +
              (previewWidth === 'mobile' ? ' max-w-[320px]' : ' w-full')
            }
          >
            <p className={'mb-2 text-[11px] font-bold uppercase tracking-[0.14em] ' + stageText}>
              Component playground · {theme}
            </p>

            {activeExample === 'buttons' && (
              <section aria-labelledby="gallery-buttons-title" className="space-y-4">
                <h3 id="gallery-buttons-title" className="text-xl font-bold tracking-[-0.015em]">
                  Action buttons
                </h3>
                <p className={'text-sm leading-6 ' + stageText}>
                  Choose a semantic style and test a real action with keyboard or pointer input.
                </p>
                <fieldset>
                  <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.06em]">
                    Action intent
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {(['primary', 'secondary', 'danger'] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={tone === value}
                        onClick={() => setTone(value)}
                        className={
                          'min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-all ' +
                          (tone === value
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                            : dark
                              ? 'border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]'
                              : 'border-slate-900/12 bg-white/75 text-slate-700 hover:bg-white')
                        }
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <button
                  type="button"
                  onClick={() => setNotice(tone + ' action activated locally')}
                  className={'inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm font-semibold ' + toneStyles[tone]}
                >
                  {tone === 'danger' ? 'Delete sample' : tone === 'secondary' ? 'Preview settings' : 'Save sample'}
                </button>
              </section>
            )}

            {activeExample === 'forms' && (
              <section aria-labelledby="gallery-form-title" className="space-y-4">
                <h3 id="gallery-form-title" className="text-xl font-bold tracking-[-0.015em]">
                  Accessible form
                </h3>
                <form onSubmit={submitEmail} noValidate className="space-y-3">
                  <label htmlFor="gallery-email" className="block text-sm font-semibold">
                    Email address
                  </label>
                  <input
                    id="gallery-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setSubmitted(false);
                    }}
                    aria-invalid={emailHasError}
                    aria-describedby={emailHasError ? 'gallery-email-error' : 'gallery-email-help'}
                    className={
                      'min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm ' +
                      (emailHasError
                        ? 'border-rose-500 bg-rose-500/[0.06]'
                        : dark
                          ? 'border-white/15 bg-white/[0.06] text-slate-100 placeholder:text-slate-400'
                          : 'border-slate-900/15 bg-white/80 text-slate-900 placeholder:text-slate-400')
                    }
                  />
                  {emailHasError ? (
                    <p id="gallery-email-error" role="alert" className={dark ? 'text-sm text-rose-300' : 'text-sm text-rose-700'}>
                      Enter a valid email address to continue.
                    </p>
                  ) : (
                    <p id="gallery-email-help" className={'text-sm ' + stageText}>
                      This example validates locally and sends no data.
                    </p>
                  )}
                  <button
                    type="submit"
                    className="liquid-glass-btn-primary inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm font-semibold"
                  >
                    Validate form
                  </button>
                </form>
              </section>
            )}

            {activeExample === 'feedback' && (
              <section aria-labelledby="gallery-feedback-title" className="space-y-4">
                <h3 id="gallery-feedback-title" className="text-xl font-bold tracking-[-0.015em]">
                  Feedback and disclosure
                </h3>
                <button
                  type="button"
                  onClick={() => setNotice('Sample settings saved locally')}
                  className="liquid-glass-btn-primary inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-sm font-semibold"
                >
                  Show status update
                </button>
                <details
                  className={
                    'rounded-2xl border p-3.5 text-sm ' +
                    (dark ? 'border-white/12 bg-white/[0.04]' : 'border-slate-900/10 bg-slate-900/[0.03]')
                  }
                >
                  <summary className="cursor-pointer font-semibold">What happens next?</summary>
                  <p className={'mt-2 leading-6 ' + stageText}>
                    The browser handles native disclosure activation. No server request is made.
                  </p>
                </details>
              </section>
            )}

            <p
              role="status"
              aria-live="polite"
              className={
                'mt-6 rounded-2xl border px-4 py-3 text-sm font-medium ' +
                (dark
                  ? 'border-white/10 bg-white/[0.05] text-slate-200'
                  : 'border-slate-900/[0.08] bg-slate-900/[0.04] text-slate-700')
              }
            >
              {notice}
            </p>
          </div>
        </div>
      </section>

      {/* Inspect Source */}
      <section aria-labelledby="gallery-source-title" className="liquid-glass-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="gallery-source-title" className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Inspect source
          </h2>
          <button
            type="button"
            onClick={() => setShowSource((v) => !v)}
            aria-expanded={showSource}
            aria-controls="gallery-code"
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold"
          >
            <Code2 aria-hidden="true" size={14} />
            {showSource ? 'Hide sample code' : 'Show sample code'}
          </button>
        </div>
        {showSource && (
          <pre id="gallery-code" className="liquid-glass-code mt-4 max-w-full overflow-x-auto rounded-2xl p-4 font-mono text-xs leading-6">
            <code>{sourceExamples[activeExample]}</code>
          </pre>
        )}
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
          This is a browser-side practice area—not an online source compiler, accessibility certification or replacement for real screen-reader testing.
        </p>
      </section>
    </div>
  );
}
