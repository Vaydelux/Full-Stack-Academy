'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, ChevronDown, NotebookPen, Save } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';

export const OPEN_LESSON_NOTE_EVENT = 'academy-open-lesson-note';

/** Compact Save & Notes action pills placed in the lesson header row. */
export function LessonHeaderActions({ lessonId }: { lessonId: string }) {
  const hydrated = useAcademy((s) => s.hydrated);
  const hydrate = useAcademy((s) => s.hydrate);
  const savedNote = useAcademy((s) => s.progress.notes[lessonId] ?? '');
  const bookmarked = useAcademy((s) => s.progress.bookmarks[lessonId] === true);
  const toggleBookmark = useAcademy((s) => s.toggleBookmark);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const hasNote = savedNote.trim().length > 0;

  function onToggleSave() {
    toggleBookmark(lessonId);
    const failed = useAcademy.getState().storageError;
    if (!failed && !bookmarked) {
      useAcademyUI.getState().recordStudyAction('Lesson bookmarked');
    }
  }

  function onOpenNotes() {
    window.dispatchEvent(
      new CustomEvent(OPEN_LESSON_NOTE_EVENT, { detail: { lessonId } })
    );
    document
      .getElementById('lesson-tools')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <div
      role="group"
      aria-label="Lesson quick actions"
      className="flex shrink-0 items-center gap-1.5"
    >
      <button
        type="button"
        disabled={!hydrated}
        onClick={onToggleSave}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? 'Remove saved lesson' : 'Save lesson'}
        className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-all active:scale-[0.97] disabled:opacity-50 sm:px-3 ${
          bookmarked
            ? 'glass-accent-pill font-bold'
            : 'liquid-glass-pill text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
        }`}
      >
        {bookmarked ? (
          <BookmarkCheck size={14} aria-hidden="true" />
        ) : (
          <Bookmark size={14} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{bookmarked ? 'Saved' : 'Save'}</span>
      </button>

      <button
        type="button"
        onClick={onOpenNotes}
        aria-label={hasNote ? 'Open saved study note' : 'Open study notes'}
        className="liquid-glass-pill relative inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-700 transition-all hover:text-slate-950 active:scale-[0.97] sm:px-3 dark:text-slate-200 dark:hover:text-white"
      >
        <NotebookPen size={14} aria-hidden="true" className="glass-accent-text" />
        <span className="hidden sm:inline">Notes</span>
        {hasNote && (
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
          />
        )}
      </button>
    </div>
  );
}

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
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  useEffect(() => {
    if (window.location.hash === '#lesson-tools' && detailsRef.current) {
      detailsRef.current.open = true;
    }

    function handleOpenNote(event: Event) {
      const detail = (event as CustomEvent<{ lessonId?: string }>).detail;
      if (detail?.lessonId && detail.lessonId !== lessonId) return;
      if (detailsRef.current) {
        detailsRef.current.open = true;
      }
      document
        .getElementById('lesson-tools')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus({ preventScroll: true });
      });
    }

    window.addEventListener(OPEN_LESSON_NOTE_EVENT, handleOpenNote);
    return () => window.removeEventListener(OPEN_LESSON_NOTE_EVENT, handleOpenNote);
  }, [lessonId]);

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
      className="liquid-glass-card mt-8 min-w-0 scroll-mt-28 rounded-[22px] p-4 sm:p-5"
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
          className="text-sm font-semibold glass-accent-text hover:underline"
        >
          View saved lessons
        </Link>
      </div>

      <details
        ref={detailsRef}
        className="group mt-4 border-t border-slate-900/[0.08] pt-4 dark:border-white/[0.10]"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-bold text-slate-900 select-none dark:text-slate-100 [&::-webkit-details-marker]:hidden">
          <NotebookPen className="shrink-0 glass-accent-text" size={17} aria-hidden="true" />
          <span>Private study note</span>
          <span className="font-mono text-xs font-medium text-slate-600 sm:text-[13px] dark:text-slate-400">
            · {savedNote.trim() ? 'saved' : 'optional'}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="ml-auto shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
          />
        </summary>

        <p className="mt-3 text-base leading-[1.65] text-slate-700 dark:text-slate-300">
          Keep a question, code insight or next action beside this article. Notes stay in this browser and are included in progress backups. Do not save passwords or secrets.
        </p>

        <label
          htmlFor={'lesson-note-' + lessonId}
          className="mt-4 block text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          Note for{' '}
          <span className="font-mono text-[13px] font-semibold glass-accent-text">
            {lessonId}
          </span>
        </label>

        <textarea
          ref={textareaRef}
          id={'lesson-note-' + lessonId}
          value={draft}
          maxLength={20000}
          rows={5}
          disabled={!hydrated}
          onChange={(e) => {
            setLocalNote({ saved: savedNote, draft: e.target.value });
            setFeedback('');
          }}
          className="liquid-glass-input mt-2 w-full resize-y rounded-2xl p-3.5 text-base leading-[1.65] disabled:opacity-60"
          placeholder="What should you remember or practice next?"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hydrated || !dirty}
            onClick={saveNote}
            className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Save size={15} aria-hidden="true" />
            Save note
          </button>
          <span className="font-mono text-xs tabular-nums text-slate-600 sm:text-[13px] dark:text-slate-400">
            {draft.length.toLocaleString()} / 20,000 characters
          </span>
        </div>

        {dirty && (
          <p className="mt-2.5 text-sm font-medium text-amber-800 dark:text-amber-300">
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
          className="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
        >
          {feedback}
        </p>
      )}
    </section>
  );
}
