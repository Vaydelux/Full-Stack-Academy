'use client';

import { create } from 'zustand';

/* ------------------------------------------------------------------ */
/* Types & Constants                                                   */
/* ------------------------------------------------------------------ */

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';
export type WallpaperId = 'aurora' | 'ocean' | 'sunset' | 'sage' | 'titanium';
export type LessonViewMode = 'scroll' | 'deck';
export type FocusDurationMin = 15 | 25 | 45;

export interface WallpaperMeta {
  id: WallpaperId;
  label: string;
  tagline: string;
  swatchLight: string;
  swatchDark: string;
  accentLight: string;
  accentDark: string;
}

export const WALLPAPERS: readonly WallpaperMeta[] = [
  {
    id: 'aurora',
    label: 'Aurora',
    tagline: 'Daylight Sky & Midnight Sapphire',
    swatchLight: 'linear-gradient(135deg, #dcebff 0%, #e7e8ff 52%, #ffece4 100%)',
    swatchDark: 'linear-gradient(135deg, #0b1437 0%, #1d4ed8 48%, #4f46e5 100%)',
    accentLight: '#0066cc',
    accentDark: '#5ac8fa',
  },
  {
    id: 'ocean',
    label: 'Ocean Glass',
    tagline: 'Coastal Glacier & Abyssal Teal',
    swatchLight: 'linear-gradient(135deg, #d7f0fc 0%, #e4f7f8 52%, #edf8ff 100%)',
    swatchDark: 'linear-gradient(135deg, #061c2e 0%, #0369a1 50%, #0f766e 100%)',
    accentLight: '#0369a1',
    accentDark: '#38bdf8',
  },
  {
    id: 'sunset',
    label: 'Sunset Coral',
    tagline: 'Warm Apricot & Dusk Ember',
    swatchLight: 'linear-gradient(135deg, #ffedd5 0%, #ffe4e6 52%, #fef3c7 100%)',
    swatchDark: 'linear-gradient(135deg, #241124 0%, #9a3412 52%, #c2410c 100%)',
    accentLight: '#c2410c',
    accentDark: '#fb923c',
  },
  {
    id: 'sage',
    label: 'Alpine Sage',
    tagline: 'Botanical Morning & Evergreen Night',
    swatchLight: 'linear-gradient(135deg, #dcfce7 0%, #e6f5ee 52%, #ecfdf5 100%)',
    swatchDark: 'linear-gradient(135deg, #071e19 0%, #065f46 52%, #0f766e 100%)',
    accentLight: '#047857',
    accentDark: '#34d399',
  },
  {
    id: 'titanium',
    label: 'Titanium',
    tagline: 'Natural Porcelain & Space Black',
    swatchLight: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 52%, #f8fafc 100%)',
    swatchDark: 'linear-gradient(135deg, #0d1017 0%, #262c38 52%, #171b24 100%)',
    accentLight: '#334155',
    accentDark: '#cbd5e1',
  },
] as const;

export const UI_STORAGE_KEY = 'fullstack-academy-ui-v1';
const LEGACY_ACADEMY_STORAGE_KEY = 'fullstack-academy-v1';

export interface IslandContext {
  active: boolean;
  lessonId?: string;
  lessonTitle?: string;
  chapterTitle?: string;
  progressPct: number;
  stepLabel?: string;
}

export interface IslandToast {
  id: number;
  msg: string;
  tone: 'info' | 'success' | 'accent';
}

export interface FocusTimerState {
  durationMin: FocusDurationMin;
  remainingSec: number;
  running: boolean;
  completedSessions: number;
}

export interface StudyMomentumState {
  streakDays: number;
  lastStudyDate: string | null;
  todayActions: number;
  dailyGoal: number;
}

export interface AcademyUIState {
  hydrated: boolean;
  themeMode: ThemePreference;
  resolvedTheme: ResolvedTheme;
  wallpaper: WallpaperId;
  lessonViewMode: LessonViewMode;
  checkedSteps: Record<string, number[]>;
  spotlightOpen: boolean;
  islandExpanded: boolean;
  islandContext: IslandContext;
  islandToast: IslandToast | null;
  focusTimer: FocusTimerState;
  momentum: StudyMomentumState;

  hydrateUI: () => void;
  setThemeMode: (mode: ThemePreference) => void;
  setResolvedTheme: (resolved: ResolvedTheme) => void;
  cycleTheme: () => void;
  setWallpaper: (wp: WallpaperId) => void;
  setLessonViewMode: (mode: LessonViewMode) => void;
  toggleLessonStep: (lessonId: string, stepNumber: number) => void;
  setSpotlightOpen: (open: boolean) => void;
  setIslandExpanded: (open: boolean) => void;
  setIslandContext: (ctx: IslandContext) => void;
  clearIslandContext: () => void;
  pushIslandToast: (msg: string, tone?: IslandToast['tone']) => void;
  dismissIslandToast: (id: number) => void;
  setFocusDuration: (minutes: FocusDurationMin) => void;
  toggleFocusTimer: () => void;
  resetFocusTimer: () => void;
  tickFocusTimer: () => void;
  recordStudyAction: (toastMsg?: string) => void;
  setDailyGoal: (goal: number) => void;
}

/* ------------------------------------------------------------------ */
/* Pure Helpers & Validation                                           */
/* ------------------------------------------------------------------ */

const VALID_THEMES = new Set<ThemePreference>(['system', 'light', 'dark']);
const VALID_WALLPAPERS = new Set<WallpaperId>(WALLPAPERS.map((w) => w.id));
const VALID_VIEW_MODES = new Set<LessonViewMode>(['scroll', 'deck']);
const VALID_FOCUS_DURATIONS = new Set<FocusDurationMin>([15, 25, 45]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const DEFAULT_FOCUS_TIMER: FocusTimerState = {
  durationMin: 25,
  remainingSec: 1500,
  running: false,
  completedSessions: 0,
};

const DEFAULT_MOMENTUM: StudyMomentumState = {
  streakDays: 0,
  lastStudyDate: null,
  todayActions: 0,
  dailyGoal: 5,
};

const DEFAULT_ISLAND_CONTEXT: IslandContext = {
  active: false,
  progressPct: 0,
};

function clampDailyGoal(value: unknown, fallback = 5): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(20, Math.max(1, Math.round(value)));
}

function clampNonNegativeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayAndYesterday(now = new Date()): { today: string; yesterday: string } {
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  return {
    today: formatLocalDate(todayDate),
    yesterday: formatLocalDate(yesterdayDate),
  };
}

/**
 * Pure streak & daily-momentum transition helper for direct unit testing.
 * - Same day: keeps streak >= 1 and increments todayActions.
 * - Consecutive day (yesterday): increments streak and resets todayActions to 1.
 * - First action or lapsed streak: starts a fresh 1-day streak with todayActions = 1.
 */
export function computeNextMomentum(
  prev: StudyMomentumState,
  today: string,
  yesterday: string
): StudyMomentumState {
  const dailyGoal = clampDailyGoal(prev.dailyGoal, 5);
  const prevStreak = clampNonNegativeInt(prev.streakDays, 0);
  const prevTodayActions = clampNonNegativeInt(prev.todayActions, 0);

  if (prev.lastStudyDate === today) {
    return {
      streakDays: Math.max(1, prevStreak),
      lastStudyDate: today,
      todayActions: prevTodayActions + 1,
      dailyGoal,
    };
  }

  if (prev.lastStudyDate === yesterday) {
    return {
      streakDays: prevStreak + 1,
      lastStudyDate: today,
      todayActions: 1,
      dailyGoal,
    };
  }

  return {
    streakDays: 1,
    lastStudyDate: today,
    todayActions: 1,
    dailyGoal,
  };
}

function reconcileHydratedMomentum(
  raw: StudyMomentumState,
  today: string,
  yesterday: string
): StudyMomentumState {
  const dailyGoal = clampDailyGoal(raw.dailyGoal, 5);
  const streakDays = clampNonNegativeInt(raw.streakDays, 0);
  const todayActions = clampNonNegativeInt(raw.todayActions, 0);
  const lastStudyDate =
    typeof raw.lastStudyDate === 'string' && ISO_DATE_RE.test(raw.lastStudyDate)
      ? raw.lastStudyDate
      : null;

  if (lastStudyDate === today) {
    return {
      streakDays: Math.max(streakDays, todayActions > 0 ? 1 : 0),
      lastStudyDate,
      todayActions,
      dailyGoal,
    };
  }

  if (lastStudyDate === yesterday) {
    return {
      streakDays,
      lastStudyDate,
      todayActions: 0,
      dailyGoal,
    };
  }

  return {
    streakDays: 0,
    lastStudyDate,
    todayActions: 0,
    dailyGoal,
  };
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'dark';
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'dark';
  }
}

function resolveThemePreference(mode: ThemePreference): ResolvedTheme {
  return mode === 'system' ? getSystemTheme() : mode;
}

function sanitizeCheckedSteps(input: unknown): Record<string, number[]> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const result: Record<string, number[]> = {};
  const entries = Object.entries(input as Record<string, unknown>);
  for (const [lessonId, steps] of entries) {
    if (!lessonId || lessonId.length > 64 || !Array.isArray(steps)) continue;
    const valid = [
      ...new Set(
        steps.filter(
          (n): n is number =>
            typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 200
        )
      ),
    ].sort((a, b) => a - b);
    if (valid.length > 0) {
      result[lessonId] = valid;
    }
  }
  return result;
}

interface PersistedUIState {
  themeMode: ThemePreference;
  wallpaper: WallpaperId;
  lessonViewMode: LessonViewMode;
  checkedSteps: Record<string, number[]>;
  momentum: StudyMomentumState;
  focusDurationMin: FocusDurationMin;
  completedFocusSessions: number;
}

function readLegacyAcademyTheme(): ResolvedTheme | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_ACADEMY_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const theme = (parsed as Record<string, unknown>).theme;
      if (theme === 'light' || theme === 'dark') return theme;
    }
  } catch {
    return null;
  }
  return null;
}

function readPersistedUI(): PersistedUIState {
  const { today, yesterday } = getTodayAndYesterday();
  /* Dark-first: the editorial CSS/26 theme ships dark without a choice. */
  const fallback: PersistedUIState = {
    themeMode: 'dark',
    wallpaper: 'aurora',
    lessonViewMode: 'scroll',
    checkedSteps: {},
    momentum: { ...DEFAULT_MOMENTUM },
    focusDurationMin: 25,
    completedFocusSessions: 0,
  };

  if (typeof window === 'undefined') return fallback;

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(UI_STORAGE_KEY);
  } catch {
    return fallback;
  }

  if (raw === null) {
    const legacyTheme = readLegacyAcademyTheme();
    return legacyTheme ? { ...fallback, themeMode: legacyTheme } : fallback;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fallback;
    }
    const record = parsed as Record<string, unknown>;

    const themeMode =
      typeof record.themeMode === 'string' &&
      VALID_THEMES.has(record.themeMode as ThemePreference)
        ? (record.themeMode as ThemePreference)
        : 'system';

    const wallpaper =
      typeof record.wallpaper === 'string' &&
      VALID_WALLPAPERS.has(record.wallpaper as WallpaperId)
        ? (record.wallpaper as WallpaperId)
        : 'aurora';

    const lessonViewMode =
      typeof record.lessonViewMode === 'string' &&
      VALID_VIEW_MODES.has(record.lessonViewMode as LessonViewMode)
        ? (record.lessonViewMode as LessonViewMode)
        : 'scroll';

    const checkedSteps = sanitizeCheckedSteps(record.checkedSteps);

    const rawMomentum =
      record.momentum && typeof record.momentum === 'object' && !Array.isArray(record.momentum)
        ? (record.momentum as Record<string, unknown>)
        : {};

    const momentum = reconcileHydratedMomentum(
      {
        streakDays: clampNonNegativeInt(rawMomentum.streakDays, 0),
        lastStudyDate:
          typeof rawMomentum.lastStudyDate === 'string' ? rawMomentum.lastStudyDate : null,
        todayActions: clampNonNegativeInt(rawMomentum.todayActions, 0),
        dailyGoal: clampDailyGoal(rawMomentum.dailyGoal, 5),
      },
      today,
      yesterday
    );

    const focusDurationMin =
      typeof record.focusDurationMin === 'number' &&
      VALID_FOCUS_DURATIONS.has(record.focusDurationMin as FocusDurationMin)
        ? (record.focusDurationMin as FocusDurationMin)
        : 25;

    const completedFocusSessions = clampNonNegativeInt(record.completedFocusSessions, 0);

    return {
      themeMode,
      wallpaper,
      lessonViewMode,
      checkedSteps,
      momentum,
      focusDurationMin,
      completedFocusSessions,
    };
  } catch {
    return fallback;
  }
}

function persistUI(state: AcademyUIState): void {
  if (typeof window === 'undefined') return;
  const payload: PersistedUIState = {
    themeMode: state.themeMode,
    wallpaper: state.wallpaper,
    lessonViewMode: state.lessonViewMode,
    checkedSteps: state.checkedSteps,
    momentum: state.momentum,
    focusDurationMin: state.focusTimer.durationMin,
    completedFocusSessions: state.focusTimer.completedSessions,
  };
  try {
    window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Graceful no-op in private browsing or quota-exceeded environments.
  }
}

/* ------------------------------------------------------------------ */
/* Academy Theme Mirror Bridge (keeps store.ts & v1 backup in sync)    */
/* ------------------------------------------------------------------ */

let academyThemeMirror: ((theme: ResolvedTheme) => void) | null = null;

/**
 * Registered by ProgressStorageSync so explicit light/dark choices mirror
 * synchronously into `useAcademy` without forcing Node unit tests of this
 * module to pull in the full curriculum/store graph.
 */
export function registerAcademyThemeMirror(
  mirror: ((theme: ResolvedTheme) => void) | null
): void {
  academyThemeMirror = mirror;
}

function mirrorThemeToAcademy(mode: ResolvedTheme): void {
  if (academyThemeMirror) {
    academyThemeMirror(mode);
    return;
  }
  if (typeof window === 'undefined') return;
  void import('./store')
    .then(({ useAcademy }) => {
      const academy = useAcademy.getState();
      if (academy.hydrated && academy.progress.theme !== mode) {
        academy.setTheme(mode);
      }
    })
    .catch(() => {
      // Ignore outside browser/Next bundler context.
    });
}

/* ------------------------------------------------------------------ */
/* Zustand Store                                                       */
/* ------------------------------------------------------------------ */

let islandToastSeq = 0;

function createIslandToast(
  msg: string,
  tone: IslandToast['tone'] = 'info'
): IslandToast {
  return { id: ++islandToastSeq, msg, tone };
}

export const useAcademyUI = create<AcademyUIState>((set, get) => ({
  hydrated: false,
  themeMode: 'dark',
  resolvedTheme: 'dark',
  wallpaper: 'aurora',
  lessonViewMode: 'scroll',
  checkedSteps: {},
  spotlightOpen: false,
  islandExpanded: false,
  islandContext: DEFAULT_ISLAND_CONTEXT,
  islandToast: null,
  focusTimer: DEFAULT_FOCUS_TIMER,
  momentum: DEFAULT_MOMENTUM,

  hydrateUI: () => {
    const persisted = readPersistedUI();
    const resolvedTheme = resolveThemePreference(persisted.themeMode);
    set((prev) => {
      const keepRunningTimer =
        prev.hydrated &&
        prev.focusTimer.running &&
        prev.focusTimer.durationMin === persisted.focusDurationMin;
      return {
        hydrated: true,
        themeMode: persisted.themeMode,
        resolvedTheme,
        wallpaper: persisted.wallpaper,
        lessonViewMode: persisted.lessonViewMode,
        checkedSteps: persisted.checkedSteps,
        momentum: persisted.momentum,
        focusTimer: keepRunningTimer
          ? {
              ...prev.focusTimer,
              completedSessions: Math.max(
                prev.focusTimer.completedSessions,
                persisted.completedFocusSessions
              ),
            }
          : {
              durationMin: persisted.focusDurationMin,
              remainingSec: persisted.focusDurationMin * 60,
              running: false,
              completedSessions: persisted.completedFocusSessions,
            },
      };
    });
  },

  setThemeMode: (mode) => {
    if (!VALID_THEMES.has(mode)) return;
    const resolvedTheme = resolveThemePreference(mode);
    const label =
      mode === 'system'
        ? 'Appearance: Auto'
        : mode === 'light'
          ? 'Appearance: Light'
          : 'Appearance: Dark';
    set({
      themeMode: mode,
      resolvedTheme,
      islandToast: createIslandToast(label, 'info'),
    });
    persistUI(get());
    if (mode === 'light' || mode === 'dark') {
      mirrorThemeToAcademy(mode);
    }
  },

  setResolvedTheme: (resolved) => {
    if (resolved !== 'light' && resolved !== 'dark') return;
    set({ resolvedTheme: resolved });
  },

  cycleTheme: () => {
    const current = get().themeMode;
    const next: ThemePreference =
      current === 'light' ? 'dark' : current === 'dark' ? 'system' : 'light';
    get().setThemeMode(next);
  },

  setWallpaper: (wp) => {
    const meta = WALLPAPERS.find((item) => item.id === wp);
    if (!meta) return;
    set({
      wallpaper: wp,
      islandToast: createIslandToast(`Wallpaper: ${meta.label}`, 'accent'),
    });
    persistUI(get());
  },

  setLessonViewMode: (mode) => {
    if (!VALID_VIEW_MODES.has(mode)) return;
    set({
      lessonViewMode: mode,
      islandToast: createIslandToast(
        mode === 'deck' ? 'Focus Deck mode' : 'Classic Scroll mode',
        'info'
      ),
    });
    persistUI(get());
  },

  toggleLessonStep: (lessonId, stepNumber) => {
    if (!lessonId || !Number.isInteger(stepNumber) || stepNumber < 0) return;
    let added = false;
    set((state) => {
      const existing = new Set(state.checkedSteps[lessonId] ?? []);
      if (existing.has(stepNumber)) {
        existing.delete(stepNumber);
      } else {
        existing.add(stepNumber);
        added = true;
      }
      const nextChecked = { ...state.checkedSteps };
      if (existing.size === 0) {
        delete nextChecked[lessonId];
      } else {
        nextChecked[lessonId] = [...existing].sort((a, b) => a - b);
      }
      return { checkedSteps: nextChecked };
    });
    persistUI(get());
    if (added) {
      get().recordStudyAction('Step checked off');
    }
  },

  setSpotlightOpen: (open) =>
    set((state) => ({
      spotlightOpen: open,
      islandExpanded: open ? false : state.islandExpanded,
    })),

  setIslandExpanded: (open) =>
    set((state) => ({
      islandExpanded: open,
      spotlightOpen: open ? false : state.spotlightOpen,
    })),

  setIslandContext: (ctx) => {
    const progressPct = Number.isFinite(ctx.progressPct)
      ? Math.min(100, Math.max(0, Math.round(ctx.progressPct)))
      : 0;
    set({
      islandContext: {
        ...ctx,
        progressPct,
      },
    });
  },

  clearIslandContext: () => set({ islandContext: DEFAULT_ISLAND_CONTEXT }),

  pushIslandToast: (msg, tone = 'info') => {
    set({ islandToast: createIslandToast(msg, tone) });
  },

  dismissIslandToast: (id) => {
    set((state) => (state.islandToast?.id === id ? { islandToast: null } : {}));
  },

  setFocusDuration: (minutes) => {
    if (!VALID_FOCUS_DURATIONS.has(minutes)) return;
    set((state) => ({
      focusTimer: {
        ...state.focusTimer,
        durationMin: minutes,
        remainingSec: minutes * 60,
        running: false,
      },
    }));
    persistUI(get());
  },

  toggleFocusTimer: () => {
    set((state) => {
      const nextRunning = !state.focusTimer.running;
      const remainingSec =
        nextRunning && state.focusTimer.remainingSec <= 0
          ? state.focusTimer.durationMin * 60
          : state.focusTimer.remainingSec;
      return {
        focusTimer: {
          ...state.focusTimer,
          running: nextRunning,
          remainingSec,
        },
      };
    });
  },

  resetFocusTimer: () => {
    set((state) => ({
      focusTimer: {
        ...state.focusTimer,
        remainingSec: state.focusTimer.durationMin * 60,
        running: false,
      },
    }));
  },

  tickFocusTimer: () => {
    const current = get().focusTimer;
    if (!current.running) return;
    if (current.remainingSec <= 1) {
      set((state) => ({
        focusTimer: {
          ...state.focusTimer,
          running: false,
          remainingSec: state.focusTimer.durationMin * 60,
          completedSessions: state.focusTimer.completedSessions + 1,
        },
      }));
      persistUI(get());
      get().recordStudyAction('Focus sprint complete!');
      return;
    }
    set((state) => ({
      focusTimer: {
        ...state.focusTimer,
        remainingSec: state.focusTimer.remainingSec - 1,
      },
    }));
  },

  recordStudyAction: (toastMsg) => {
    const { today, yesterday } = getTodayAndYesterday();
    const prev = get().momentum;
    const prevTodayCount = prev.lastStudyDate === today ? prev.todayActions : 0;
    const next = computeNextMomentum(prev, today, yesterday);
    const hitDailyGoal =
      prevTodayCount < next.dailyGoal && next.todayActions >= next.dailyGoal;

    const finalToast = hitDailyGoal
      ? createIslandToast(
          `Daily goal reached · ${next.streakDays}-day streak!`,
          'success'
        )
      : toastMsg
        ? createIslandToast(toastMsg, 'success')
        : get().islandToast;

    set({
      momentum: next,
      islandToast: finalToast,
    });
    persistUI(get());
  },

  setDailyGoal: (goal) => {
    const clamped = clampDailyGoal(goal, get().momentum.dailyGoal);
    set((state) => ({
      momentum: {
        ...state.momentum,
        dailyGoal: clamped,
      },
    }));
    persistUI(get());
  },
}));
