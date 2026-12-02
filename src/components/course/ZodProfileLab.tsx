'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Code2, RotateCcw, ShieldCheck } from 'lucide-react';
import { GlassBadge } from '@/components/ui/GlassPrimitives';
import { validateProfile, type ProfileOutput } from '@/lib/academy/zod-profile';

type FormState = {
  displayName: string;
  email: string;
  age: string;
  contact: 'email' | 'none';
  agreed: boolean;
};
type Errors = Partial<Record<keyof FormState, string>>;
const empty: FormState = { displayName: '', email: '', age: '', contact: 'email', agreed: false };
const optionClass = 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100';

export function ZodProfileLab() {
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<ProfileOutput | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [showCode, setShowCode] = useState(false);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setResult(null);
    setAttempted(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    const parsed = validateProfile(form);
    if (parsed.success) {
      setErrors({});
      setResult(parsed.data);
      return;
    }
    const next: Errors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === 'string' && field in form) {
        const key = field as keyof FormState;
        if (!next[key]) next[key] = issue.message;
      }
    }
    setErrors(next);
    setResult(null);
  }

  function reset() {
    setForm(empty);
    setErrors({});
    setResult(null);
    setAttempted(false);
  }

  const inputStyle = 'liquid-glass-input min-h-11 w-full min-w-0 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500';
  const errorBorder = (error?: string) => (error ? ' !border-rose-500 ring-1 ring-rose-500/30' : '');

  function fieldError(key: keyof FormState) {
    return errors[key] ? (
      <p id={'zod-' + key + '-error'} className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
        {errors[key]}
      </p>
    ) : null;
  }

  function describedBy(key: keyof FormState) {
    return errors[key] ? 'zod-' + key + '-error' : undefined;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      {/* Profile Validation Form */}
      <form
        noValidate
        onSubmit={submit}
        className="liquid-glass-elevated min-w-0 space-y-5 rounded-[26px] p-5 sm:p-7"
        aria-labelledby="profile-form-heading"
      >
        <div>
          <GlassBadge tone="accent" dot>
            <ShieldCheck aria-hidden="true" size={11} />
            Zod 4 strictObject
          </GlassBadge>
          <h2 id="profile-form-heading" className="mt-3 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
            Profile validation
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Enter sample data to see real Zod 4 parsing and field errors. Nothing is saved or transmitted.
          </p>
        </div>

        <div className="min-w-0">
          <label htmlFor="zod-displayName" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Display name
          </label>
          <input
            id="zod-displayName"
            name="displayName"
            autoComplete="off"
            maxLength={90}
            value={form.displayName}
            onChange={(e) => update('displayName', e.target.value)}
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={describedBy('displayName')}
            className={inputStyle + errorBorder(errors.displayName)}
            placeholder="Ava Mendoza"
          />
          {fieldError('displayName')}
        </div>

        <div className="min-w-0">
          <label htmlFor="zod-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Email (sample only)
          </label>
          <input
            id="zod-email"
            name="email"
            type="email"
            autoComplete="off"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
            className={inputStyle + errorBorder(errors.email)}
            placeholder="ava@example.test"
          />
          {fieldError('email')}
        </div>

        <div className="min-w-0">
          <label htmlFor="zod-age" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Age
          </label>
          <input
            id="zod-age"
            name="age"
            type="text"
            inputMode="numeric"
            value={form.age}
            onChange={(e) => update('age', e.target.value)}
            aria-invalid={Boolean(errors.age)}
            aria-describedby={describedBy('age')}
            className={inputStyle + errorBorder(errors.age)}
            placeholder="21"
          />
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Try 17, 21, or a nonnumber. Zod coerces valid numeric text.
          </p>
          {fieldError('age')}
        </div>

        <div className="min-w-0">
          <label htmlFor="zod-contact" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Contact preference
          </label>
          <select
            id="zod-contact"
            name="contact"
            value={form.contact}
            onChange={(e) => update('contact', e.target.value as FormState['contact'])}
            className={inputStyle + errorBorder(errors.contact)}
            aria-invalid={Boolean(errors.contact)}
            aria-describedby={describedBy('contact')}
          >
            <option className={optionClass} value="email">Email</option>
            <option className={optionClass} value="none">No notifications</option>
          </select>
          {fieldError('contact')}
        </div>

        <div className="liquid-glass-inset rounded-2xl p-3.5">
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              name="agreed"
              checked={form.agreed}
              onChange={(e) => update('agreed', e.target.checked)}
              aria-invalid={Boolean(errors.agreed)}
              aria-describedby={describedBy('agreed')}
              className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
            />
            <span>I agree to the sample profile validation rules. No account is created.</span>
          </label>
          {fieldError('agreed')}
        </div>

        {attempted && !result && (
          <p
            role="alert"
            className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.10] px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-400/30 dark:bg-rose-400/[0.12] dark:text-rose-200"
          >
            Please correct the marked fields. No data was submitted.
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <CheckCircle2 aria-hidden="true" size={15} />
            Validate profile
          </button>
          <button
            type="button"
            onClick={reset}
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <RotateCcw aria-hidden="true" size={14} />
            Reset sample
          </button>
        </div>
      </form>

      {/* Validated Output & Schema Inspector */}
      <div className="min-w-0 space-y-5">
        <section aria-labelledby="profile-preview-title" className="liquid-glass-card min-w-0 rounded-[26px] p-5 sm:p-6">
          <h2 id="profile-preview-title" className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Validated output
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Successful input is normalized and explicitly allowlisted by the strict schema. No server call is involved.
          </p>
          <div role="status" aria-live="polite" className="liquid-glass-inset mt-4 rounded-2xl p-4">
            {result ? (
              <>
                <div className="mb-3">
                  <GlassBadge tone="emerald" size="sm" dot>
                    Valid profile · local only
                  </GlassBadge>
                </div>
                <pre className="liquid-glass-code max-w-full overflow-x-auto rounded-xl p-3.5 font-mono text-xs leading-6">
                  <code>{JSON.stringify(result, null, 2)}</code>
                </pre>
              </>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {attempted
                  ? 'Validation failed. Resolve the field messages.'
                  : 'Complete the form and choose Validate profile to inspect normalized values.'}
              </p>
            )}
          </div>
        </section>

        <section className="liquid-glass-card min-w-0 rounded-[26px] p-5 sm:p-6" aria-labelledby="profile-code-title">
          <h2 id="profile-code-title" className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Understand the schema
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            The profile uses a shared strict Zod object. It trims names, lowercases email, coerces age, applies default contact preference and requires consent.
          </p>
          <button
            type="button"
            aria-expanded={showCode}
            aria-controls="profile-source"
            onClick={() => setShowCode((v) => !v)}
            className="liquid-glass-btn-secondary mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold"
          >
            <Code2 aria-hidden="true" size={14} />
            {showCode ? 'Hide schema example' : 'Show schema example'}
          </button>
          {showCode && (
            <pre id="profile-source" className="liquid-glass-code mt-4 max-w-full overflow-x-auto rounded-2xl p-4 font-mono text-xs leading-6">
              <code>{`const ProfileSchema = z.strictObject({
  displayName: z.string().trim().min(2).max(80),
  email: z.email().transform(x => x.toLowerCase()),
  age: z.coerce.number().int().min(18).max(120),
  contact: z.enum(['email', 'none']).default('email'),
  agreed: z.literal(true),
});`}</code>
            </pre>
          )}
        </section>
      </div>
    </div>
  );
}
