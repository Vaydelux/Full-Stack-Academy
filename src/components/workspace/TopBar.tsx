'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  BookOpenText,
  Bug,
  Download,
  Ellipsis,
  Flag,
  Monitor,
  Moon,
  Search,
  Sun,
  Upload,
} from 'lucide-react';
import { DynamicIsland } from '@/components/ui/DynamicIsland';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import { useWorkspaceCourse } from './WorkspaceCourseContext';

export default function TopBar() {
  const setActiveView = useAcademy((s) => s.setActiveView);
  const setCommandOpen = useAcademy((s) => s.setCommandOpen);
  const exportBackupJson = useAcademy((s) => s.exportBackupJson);
  const importBackupJson = useAcademy((s) => s.importBackupJson);
  const showToast = useAcademy((s) => s.showToast);

  const themeMode = useAcademyUI((s) => s.themeMode);
  const resolvedTheme = useAcademyUI((s) => s.resolvedTheme);
  const cycleTheme = useAcademyUI((s) => s.cycleTheme);

  const fileRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const { coverage } = useWorkspaceCourse();

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current?.open && !menuRef.current.contains(event.target as Node)) {
        menuRef.current.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuRef.current?.open) {
        menuRef.current.open = false;
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const backup = () => {
    const url = URL.createObjectURL(
      new Blob([exportBackupJson()], { type: 'application/json' })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fullstack-academy-progress.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    closeMenu();
    showToast('Progress backup downloaded', 'success');
  };

  const restore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 2_000_000) {
        showToast('Backup exceeds 2 MB import limit', 'error');
        return;
      }
      const result = importBackupJson(await file.text());
      if (!result.ok) showToast(result.error ?? 'Invalid backup', 'error');
    } catch {
      showToast('Unable to read backup file', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const nextLessonHref = coverage.nextId
    ? `/learn/${coverage.nextId}`
    : '/learn/00.01.01';

  const menuItem =
    'flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/[0.09] dark:hover:text-white';

  const themeTitle =
    themeMode === 'system'
      ? `Appearance: Auto (${resolvedTheme})`
      : `Appearance: ${themeMode === 'dark' ? 'Dark' : 'Light'}`;

  return (
    <header className="liquid-glass-elevated relative z-40 flex min-h-13 shrink-0 items-center justify-between gap-2 rounded-[20px] px-2.5 py-1.5 sm:px-3.5">
      <a
        href="#academy-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-3 focus:text-slate-950 focus:shadow-lg"
      >
        Skip to lesson
      </a>

      {/* Left: Brand & Primary Links */}
      <div className="flex min-w-0 items-center gap-2 lg:flex-1">
        <button
          type="button"
          onClick={() => setActiveView('overview')}
          className="group flex min-w-0 cursor-pointer items-center gap-2 rounded-2xl px-1 py-0.5 text-left transition-opacity hover:opacity-90"
        >
          <span className="glass-accent-pill grid h-8 w-8 shrink-0 place-items-center rounded-[11px] transition-transform duration-150 group-hover:scale-105">
            <BookOpenText size={16} aria-hidden="true" />
          </span>
          <span className="sr-only truncate text-sm font-extrabold tracking-[-0.02em] text-slate-900 sm:not-sr-only dark:text-slate-50">
            Full-Stack Academy
          </span>
        </button>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 pl-2 text-xs font-semibold text-slate-600 lg:flex dark:text-slate-300"
        >
          <Link
            href="/learn"
            className="rounded-full px-2.5 py-1.5 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-950 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            Courses
          </Link>
          <Link
            href="/learn/dashboard"
            className="rounded-full px-2.5 py-1.5 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-950 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            My progress
          </Link>
          <Link
            href="/reference"
            className="rounded-full px-2.5 py-1.5 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-950 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            Reference
          </Link>
        </nav>
      </div>

      {/* Center: iOS 28 Dynamic Island */}
      <div className="flex min-w-0 shrink items-center justify-center">
        <DynamicIsland variant="workspace" nextLessonHref={nextLessonHref} />
      </div>

      {/* Right: Telemetry, Search, Theme & Overflow Menu */}
      <div className="flex shrink-0 items-center justify-end gap-1.5 lg:flex-1">
        <span
          className="liquid-glass-inset hidden rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-slate-600 xl:inline-flex dark:text-slate-300"
          title="Guided completion plus independent study"
        >
          {coverage.done}/{coverage.available} studied
        </span>

        <button
          type="button"
          aria-label="Search curriculum and references"
          onClick={() => setCommandOpen(true)}
          className="liquid-glass-pill flex h-9 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
        >
          <Search size={15} aria-hidden="true" className="text-[var(--accent)]" />
          <span className="hidden 2xl:inline">Search</span>
        </button>

        <button
          type="button"
          aria-label="Toggle color theme"
          title={themeTitle}
          onClick={cycleTheme}
          className="liquid-glass-pill grid h-9 w-9 cursor-pointer place-items-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
        >
          {themeMode === 'system' ? (
            <Monitor size={16} aria-hidden="true" />
          ) : resolvedTheme === 'dark' ? (
            <Sun size={16} aria-hidden="true" />
          ) : (
            <Moon size={16} aria-hidden="true" />
          )}
        </button>

        <details ref={menuRef} className="relative">
          <summary
            aria-label="More options"
            className="liquid-glass-pill grid h-9 w-9 cursor-pointer list-none place-items-center text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white [&::-webkit-details-marker]:hidden"
          >
            <Ellipsis size={18} aria-hidden="true" />
          </summary>
          <div className="liquid-glass-elevated absolute right-0 top-11 z-50 w-60 rounded-[22px] p-2">
            <Link href="/learn" onClick={closeMenu} className={menuItem}>
              Course catalog
            </Link>
            <Link href="/reference" onClick={closeMenu} className={menuItem}>
              Reference library
            </Link>
            <Link
              href="/learn/dashboard#independent-study"
              onClick={closeMenu}
              className={menuItem}
            >
              Independent-study backups
            </Link>
            <button
              type="button"
              onClick={() => {
                setActiveView('arena');
                closeMenu();
              }}
              className={menuItem}
            >
              <Bug size={14} aria-hidden="true" className="text-amber-500" />
              Bug Hunt Arena
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('capstone');
                closeMenu();
              }}
              className={menuItem}
            >
              <Flag size={14} aria-hidden="true" className="text-emerald-500" />
              Capstone
            </button>
            <div className="my-1.5 border-t border-slate-900/[0.08] dark:border-white/[0.09]" />
            <button type="button" onClick={backup} className={menuItem}>
              <Download size={14} aria-hidden="true" className="text-[var(--accent)]" />
              Backup guided progress
            </button>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                fileRef.current?.click();
              }}
              className={menuItem}
            >
              <Upload size={14} aria-hidden="true" className="text-[var(--accent)]" />
              Restore guided progress
            </button>
          </div>
        </details>

        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={restore}
        />
      </div>
    </header>
  );
}
