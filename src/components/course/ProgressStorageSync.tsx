'use client';

import { useEffect, useRef } from 'react';
import { STORAGE_KEY, useAcademy } from '@/lib/academy/store';
import {
  UI_STORAGE_KEY,
  registerAcademyThemeMirror,
  useAcademyUI,
} from '@/lib/academy/ui-store';
import type { ThemeMode } from '@/lib/academy/types';

/**
 * Hydrates learning progress and CSS/26 editorial UI preferences across routes,
 * mirrors the dual theme (`data-theme` + .dark/.light classes + color-scheme)
 * onto `document.documentElement`, animates theme changes with a circular
 * View Transition wipe from the toggle point, tracks OS color-scheme changes in
 * Auto mode, offers the T keyboard shortcut, and consumes origin-bound
 * storage events from sibling tabs.
 */
export function ProgressStorageSync() {
  const hydrated = useAcademy((s) => s.hydrated);
  const hydrate = useAcademy((s) => s.hydrate);

  const uiHydrated = useAcademyUI((s) => s.hydrated);
  const hydrateUI = useAcademyUI((s) => s.hydrateUI);
  const resolvedTheme = useAcademyUI((s) => s.resolvedTheme);
  const wallpaper = useAcademyUI((s) => s.wallpaper);
  const academyTheme = useAcademy((s) => s.progress.theme);

  const prevAcademyThemeRef = useRef<ThemeMode | null>(null);
  const prevResolvedThemeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrate, hydrated]);

  useEffect(() => {
    if (!uiHydrated) hydrateUI();
  }, [hydrateUI, uiHydrated]);

  useEffect(() => {
    registerAcademyThemeMirror((mode) => {
      const academy = useAcademy.getState();
      if (academy.hydrated && academy.progress.theme !== mode) {
        academy.setTheme(mode);
      }
    });
    return () => registerAcademyThemeMirror(null);
  }, []);

  /* Dual-theme mirror with a circular View Transition wipe (skipped on the
     first paint and under prefers-reduced-motion). */
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      root.classList.toggle('dark', resolvedTheme === 'dark');
      root.classList.toggle('light', resolvedTheme === 'light');
      root.dataset.theme = resolvedTheme;
      root.style.colorScheme = resolvedTheme;
    };

    const firstPaint = prevResolvedThemeRef.current === null;
    prevResolvedThemeRef.current = resolvedTheme;
    if (firstPaint) {
      applyTheme();
      return;
    }

    let reducedMotion = false;
    try {
      reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reducedMotion = false;
    }
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };
    if (typeof doc.startViewTransition === 'function' && !reducedMotion) {
      doc.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  }, [resolvedTheme]);

  useEffect(() => {
    if (!uiHydrated) return;
    document.documentElement.dataset.wallpaper = wallpaper;
  }, [uiHydrated, wallpaper]);

  /* T toggles the dual theme (guarded against typing contexts). */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key !== 't' && event.key !== 'T') return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        tag === 'kbd' ||
        target?.isContentEditable
      ) {
        return;
      }
      const root = document.documentElement;
      root.style.setProperty('--wipe-x', `${Math.round(window.innerWidth / 2)}px`);
      root.style.setProperty('--wipe-y', `${Math.round(window.innerHeight / 2)}px`);
      useAcademyUI.getState().cycleTheme();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (prevAcademyThemeRef.current === null) {
      prevAcademyThemeRef.current = academyTheme;
      return;
    }
    if (prevAcademyThemeRef.current === academyTheme) return;
    prevAcademyThemeRef.current = academyTheme;
    const ui = useAcademyUI.getState();
    if (ui.hydrated && ui.resolvedTheme !== academyTheme) {
      ui.setThemeMode(academyTheme);
    }
  }, [hydrated, academyTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = (event: MediaQueryListEvent) => {
      const ui = useAcademyUI.getState();
      if (ui.themeMode === 'system') {
        ui.setResolvedTheme(event.matches ? 'dark' : 'light');
      }
    };
    media.addEventListener('change', onSchemeChange);
    return () => media.removeEventListener('change', onSchemeChange);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      let storage: Storage;
      try { storage = window.localStorage; } catch { return; }
      if (event.storageArea !== storage) return;
      if (event.key === STORAGE_KEY || event.key === null) {
        const state = useAcademy.getState();
        // Do not erase unsaved changes in this tab after a failed read/write.
        if (!state.storageError) state.hydrate();
      }
      if (event.key === UI_STORAGE_KEY || event.key === null) {
        useAcademyUI.getState().hydrateUI();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return null;
}
