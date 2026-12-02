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
 * Hydrates learning progress and iOS 28 Liquid Glass UI preferences across routes,
 * mirrors theme/wallpaper tokens onto `document.documentElement`, tracks OS color-scheme
 * changes in Auto mode, and consumes origin-bound storage events from sibling tabs.
 */
export function ProgressStorageSync() {
  const hydrated = useAcademy((s) => s.hydrated);
  const hydrate = useAcademy((s) => s.hydrate);
  const academyTheme = useAcademy((s) => s.progress.theme);

  const uiHydrated = useAcademyUI((s) => s.hydrated);
  const hydrateUI = useAcademyUI((s) => s.hydrateUI);
  const resolvedTheme = useAcademyUI((s) => s.resolvedTheme);
  const wallpaper = useAcademyUI((s) => s.wallpaper);

  const prevAcademyThemeRef = useRef<ThemeMode | null>(null);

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

  useEffect(() => {
    if (!uiHydrated) return;
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.classList.toggle('light', resolvedTheme === 'light');
    root.style.colorScheme = resolvedTheme;
  }, [uiHydrated, resolvedTheme]);

  useEffect(() => {
    if (!uiHydrated) return;
    document.documentElement.dataset.wallpaper = wallpaper;
  }, [uiHydrated, wallpaper]);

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
