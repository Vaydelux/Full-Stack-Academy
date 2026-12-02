'use client';

import { useReducer, useState, type FormEvent } from 'react';
import { ListChecks, Plus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { GlassBadge } from '@/components/ui/GlassPrimitives';

type Task = { id: string; label: string; done: boolean };
type TaskAction =
  | { type: 'add'; task: Task }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string };

const initialTasks: Task[] = [
  { id: 'task-1', label: 'Read component props', done: false },
  { id: 'task-2', label: 'Test state transitions', done: false },
];

function reduceTasks(tasks: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'add':
      return tasks.some((task) => task.id === action.task.id) ? tasks : [...tasks, action.task];
    case 'toggle':
      return tasks.map((task) => (task.id === action.id ? { ...task, done: !task.done } : task));
    case 'remove':
      return tasks.filter((task) => task.id !== action.id);
  }
}

function DraftEditor({ initial }: { initial: string }) {
  const [draft, setDraft] = useState(initial);
  return (
    <label className="mt-4 flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300" htmlFor="profile-draft">
      Profile draft
      <input
        id="profile-draft"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="liquid-glass-input min-h-11 w-full min-w-0 rounded-xl px-3.5 py-2 text-sm font-normal normal-case tracking-normal text-slate-900 dark:text-slate-100"
      />
    </label>
  );
}

export function ReactStateLab() {
  const [score, setScore] = useState(0);
  const [tasks, dispatch] = useReducer(reduceTasks, initialTasks);
  const [taskLabel, setTaskLabel] = useState('');
  const [nextId, setNextId] = useState(3);
  const [selectedPerson, setSelectedPerson] = useState<'Ava' | 'Noel'>('Ava');

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = taskLabel.trim();
    if (!label) return;
    dispatch({ type: 'add', task: { id: `task-${nextId}`, label, done: false } });
    setNextId((id) => id + 1);
    setTaskLabel('');
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Functional State Updates */}
      <section aria-labelledby="batching-heading" className="liquid-glass-card flex min-w-0 flex-col justify-between rounded-[26px] p-5 sm:p-6">
        <div>
          <GlassBadge tone="accent" dot>
            Batching
          </GlassBadge>
          <h2 id="batching-heading" className="mt-3 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Functional state updates
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Two queued updates use the previous value. A single button activation must add two.
          </p>
          <div className="liquid-glass-inset mt-4 rounded-2xl px-4 py-3.5">
            <output aria-label="Current score" className="block text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-slate-950 dark:text-white">
              Score: {score}
            </output>
          </div>
        </div>
        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              setScore((prior) => prior + 1);
              setScore((prior) => prior + 1);
            }}
            className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Sparkles aria-hidden="true" size={14} />
            Add 2 points
          </button>
        </div>
      </section>

      {/* Keyed State Identity */}
      <section aria-labelledby="identity-heading" className="liquid-glass-card flex min-w-0 flex-col justify-between rounded-[26px] p-5 sm:p-6">
        <div>
          <GlassBadge tone="emerald" dot>
            Key identity
          </GlassBadge>
          <h2 id="identity-heading" className="mt-3 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Keyed state identity
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Switch profiles. The editor remounts with the next person&apos;s initial draft.
          </p>
          <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
            Editing:{' '}
            <strong className="glass-accent-pill ml-1 inline-flex px-2.5 py-0.5 font-semibold">
              {selectedPerson}
            </strong>
          </p>
          <DraftEditor key={selectedPerson} initial={selectedPerson} />
        </div>
        <div className="mt-5">
          <button
            type="button"
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            onClick={() => setSelectedPerson((person) => (person === 'Ava' ? 'Noel' : 'Ava'))}
          >
            <RefreshCw aria-hidden="true" size={14} />
            Switch profile
          </button>
        </div>
      </section>

      {/* Immutable Reducer & Stable IDs */}
      <section aria-labelledby="tasks-heading" className="liquid-glass-elevated min-w-0 rounded-[26px] p-5 sm:p-6 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <GlassBadge tone="accent">
            <ListChecks aria-hidden="true" size={12} />
            useReducer
          </GlassBadge>
          <span className="liquid-glass-pill px-3 py-1 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {tasks.filter((t) => t.done).length}/{tasks.length} completed
          </span>
        </div>

        <h2 id="tasks-heading" className="mt-3 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
          Immutable reducer and stable task IDs
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Adding, toggling, and removing a task must not modify previous task objects.
        </p>

        <form onSubmit={addTask} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label htmlFor="new-task" className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            New task
            <input
              id="new-task"
              value={taskLabel}
              onChange={(event) => setTaskLabel(event.target.value)}
              maxLength={120}
              placeholder="Add an immutable reducer task"
              className="liquid-glass-input min-h-11 w-full min-w-0 rounded-xl px-3.5 py-2 text-sm font-normal normal-case tracking-normal text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </label>
          <button
            type="submit"
            className="liquid-glass-btn-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Plus aria-hidden="true" size={15} />
            Add task
          </button>
        </form>

        <ul className="mt-5 space-y-2.5" aria-label="Practice tasks">
          {tasks.map((task) => (
            <li
              key={task.id}
              data-task-id={task.id}
              className="liquid-glass-inset flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => dispatch({ type: 'toggle', id: task.id })}
                  aria-label={`Mark ${task.label} complete`}
                  className="size-4 shrink-0 accent-[var(--accent)]"
                />
                <span className={task.done ? 'min-w-0 break-words text-sm text-slate-500 line-through dark:text-slate-400' : 'min-w-0 break-words text-sm font-medium text-slate-900 dark:text-slate-100'}>
                  {task.label}
                </span>
              </label>
              <button
                type="button"
                onClick={() => dispatch({ type: 'remove', id: task.id })}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-rose-500/20 bg-rose-500/[0.08] px-3 py-1 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-500/[0.15] dark:border-rose-400/25 dark:bg-rose-400/[0.10] dark:text-rose-300"
                aria-label={`Remove ${task.label}`}
              >
                <Trash2 aria-hidden="true" size={12} />
                Remove
              </button>
            </li>
          ))}
        </ul>

        {tasks.length === 0 && (
          <p role="status" className="liquid-glass-inset mt-4 rounded-2xl p-4 text-center text-sm text-slate-600 dark:text-slate-300">
            No tasks yet.
          </p>
        )}
      </section>
    </div>
  );
}
