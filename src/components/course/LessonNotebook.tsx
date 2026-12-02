'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, NotebookPen, Save } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';

/** One notes/bookmark surface shared by MDX lessons and interactive articles. */
export function LessonNotebook({ lessonId }: { lessonId: string }) {
  const hydrated = useAcademy((s) => s.hydrated);
  const hydrate = useAcademy((s) => s.hydrate);
  const savedNote = useAcademy((s) => s.progress.notes[lessonId] ?? '');
  const bookmarked = useAcademy((s) => s.progress.bookmarks[lessonId] === true);
  const storageError = useAcademy((s) => s.storageError);
  const setNote = useAcademy((s) => s.setNote);
  const toggleBookmark = useAcademy((s) => s.toggleBookmark);
  const [note, setLocalNote] = useState({ saved: savedNote, draft: savedNote });
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  if (hydrated && note.saved !== savedNote) {
    // Adopt external changes only when this form does not have unsaved edits.
    setLocalNote({
      saved: savedNote,
      draft: note.draft === note.saved ? savedNote : note.draft,
    });
  }

  const draft = note.draft;
  const dirty = draft !== savedNote;

  function saveNote() {
    setNote(lessonId, draft);
    const failed = useAcademy.getState().storageError;
    setFeedback(
      failed
        ? 'The note is available temporarily, but browser storage could not save it.'
        : 'Note saved on this device.'
    );
    if (!failed) {
      useAcademyUI.getState().recordStudyAction('Study note saved');
    }
  }

  function onBookmark() {
    toggleBookmark(lessonId);
    const failed = useAcademy.getState().storageError;
    setFeedback(
      failed
        ? 'Bookmark changed for this session, but browser storage is unavailable.'
        : bookmarked
          ? 'Removed from your saved lessons.'
          : 'Added to your saved lessons.'
    );
    if (!failed && !bookmarked) {
      useAcademyUI.getState().recordStudyAction('Lesson bookmarked');
    }
  }

  return (
    <section
      id="lesson-tools"
      aria-label="Save and annotate this lesson"
      className="liquid-glass-card mt-6 min-w-0 rounded-[22px] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={!hydrated}
          onClick={onBookmark}
          aria-pressed={bookmarked}
          className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 ${
            bookmarked
              ? 'glass-accent-pill font-bold'
              : 'liquid-glass-btn-secondary'
          }`}
        >
          {bookmarked ? (
            <BookmarkCheck size={17} aria-hidden="true" />
          ) : (
            <Bookmark size={17} aria-hidden="true" />
          )}
          {bookmarked ? 'Saved lesson' : 'Save lesson'}
        </button>

        <Link
          href="/learn/dashboard#saved-lessons"
          className="text-xs font-semibold glass-accent-text hover:underline"
        >
          View saved lessons
        </Link>
      </div>

      <details className="mt-3.5 border-t border-slate-900/[0.08] pt-3.5 dark:border-white/[0.1]">
        <summary className="flex cursor-pointer list-item items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          <NotebookPen className="mr-2 inline-block glass-accent-text" size={16} aria-hidden="true" />
          Private study note {savedNote.trim() ? '· saved' : '· optional'}
        </summary>

        <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-400">
          Keep a question, code insight or next action beside this article. Notes stay in this browser and are included in progress backups. Do not save passwords or secrets.
        </p>

        <label
          htmlFor={'lesson-note-' + lessonId}
          className="mt-3 block text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          Note for {lessonId}
        </label>

        <textarea
          id={'lesson-note-' + lessonId}
          value={draft}
          maxLength={20000}
          rows={5}
          disabled={!hydrated}
          onChange={(e) => {
            setLocalNote({ saved: savedNote, draft: e.target.value });
            setFeedback('');
          }}
          className="liquid-glass-input mt-2 w-full resize-y rounded-2xl p-3.5 text-sm leading-6 disabled:opacity-60"
          placeholder="What should you remember or practice next?"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hydrated || !dirty}
            onClick={saveNote}
            className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Save size={14} aria-hidden="true" />
            Save note
          </button>
          <span className="text-xs tabular-nums text-slate-600 dark:text-slate-400">
            {draft.length.toLocaleString()} / 20,000 characters
          </span>
        </div>

        {dirty && (
          <p className="mt-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">
            Unsaved edits — use Save note before leaving this page.
          </p>
        )}
      </details>

      {storageError && (
        <p role="alert" className="mt-3 text-sm font-semibold text-rose-700 dark:text-rose-300">
          Browser storage is unavailable or full. Your changes may disappear when this tab closes. Export a backup when storage is available.
        </p>
      )}

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
        >
          {feedback}
        </p>
      )}
    </section>
  );
}
