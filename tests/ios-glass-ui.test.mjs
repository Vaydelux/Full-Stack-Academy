import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test('ui-store provides all 5 accent wallpapers and accurate study streak math', async () => {
  const mod = await import('../src/lib/academy/ui-store.ts');
  assert.equal(mod.UI_STORAGE_KEY, 'fullstack-academy-ui-v1');
  assert.deepEqual(
    mod.WALLPAPERS.map((w) => w.id),
    ['aurora', 'ocean', 'sunset', 'sage', 'titanium'],
  );

  // First action starts streak at 1
  const day1 = mod.computeNextMomentum(
    { streakDays: 0, lastStudyDate: null, todayActions: 0, dailyGoal: 5 },
    '2026-12-02',
    '2026-12-01',
  );
  assert.equal(day1.streakDays, 1);
  assert.equal(day1.todayActions, 1);
  assert.equal(day1.lastStudyDate, '2026-12-02');

  // Same-day second action increments todayActions without double-counting streak
  const day1b = mod.computeNextMomentum(day1, '2026-12-02', '2026-12-01');
  assert.equal(day1b.streakDays, 1);
  assert.equal(day1b.todayActions, 2);

  // Consecutive next day increments streak and resets todayActions to 1
  const day2 = mod.computeNextMomentum(day1b, '2026-12-03', '2026-12-02');
  assert.equal(day2.streakDays, 2);
  assert.equal(day2.todayActions, 1);

  // Gap of 2+ days restarts streak at 1
  const afterGap = mod.computeNextMomentum(day2, '2026-12-10', '2026-12-09');
  assert.equal(afterGap.streakDays, 1);
  assert.equal(afterGap.todayActions, 1);
});

test('ui-store actions toggle theme, wallpapers, focus timer, steps, and modal exclusivity', async () => {
  const { useAcademyUI } = await import('../src/lib/academy/ui-store.ts');
  const s = useAcademyUI.getState();

  // Dark-first: the editorial CSS/26 theme ships dark without a stored choice
  assert.equal(useAcademyUI.getState().themeMode, 'dark');
  assert.equal(useAcademyUI.getState().resolvedTheme, 'dark');

  s.setWallpaper('ocean');
  assert.equal(useAcademyUI.getState().wallpaper, 'ocean');
  s.setWallpaper('aurora');

  s.setThemeMode('light');
  assert.equal(useAcademyUI.getState().themeMode, 'light');
  assert.equal(useAcademyUI.getState().resolvedTheme, 'light');

  s.setLessonViewMode('deck');
  assert.equal(useAcademyUI.getState().lessonViewMode, 'deck');
  s.setLessonViewMode('scroll');

  s.toggleLessonStep('00.01.01', 1);
  assert.deepEqual(useAcademyUI.getState().checkedSteps['00.01.01'], [1]);
  s.toggleLessonStep('00.01.01', 1);
  assert.deepEqual(useAcademyUI.getState().checkedSteps['00.01.01'] ?? [], []);

  // Spotlight and Dynamic Island expansion are mutually exclusive
  s.setIslandExpanded(true);
  assert.equal(useAcademyUI.getState().islandExpanded, true);
  s.setSpotlightOpen(true);
  assert.equal(useAcademyUI.getState().spotlightOpen, true);
  assert.equal(useAcademyUI.getState().islandExpanded, false);
  s.setSpotlightOpen(false);

  // Focus sprint timer duration & tick
  s.setFocusDuration(15);
  assert.equal(useAcademyUI.getState().focusTimer.remainingSec, 900);
  s.toggleFocusTimer();
  s.tickFocusTimer();
  assert.equal(useAcademyUI.getState().focusTimer.remainingSec, 899);
  s.resetFocusTimer();
  assert.equal(useAcademyUI.getState().focusTimer.running, false);
  assert.equal(useAcademyUI.getState().focusTimer.remainingSec, 900);
});

test('InlineCodePlayground enforces strict opaque-origin iframe sandboxing and payload caps', () => {
  const src = read('src/components/course/InlineCodePlayground.tsx');
  assert.match(src, /sandbox="allow-scripts"/);
  assert.doesNotMatch(src, /allow-same-origin/);
  assert.match(src, /65_?536/);
  assert.match(src, /e\.origin !== 'null'/);
  assert.match(src, /e\.source !== iframeRef\.current\?\.contentWindow/);
});

test('TrackConceptLab covers all 10 domain simulators across tracks 00–27 without touching formal credit', () => {
  const src = read('src/components/course/TrackConceptLab.tsx');
  assert.doesNotMatch(src, /from '@\/lib\/academy\/store'|markQuizPassed|markLessonComplete/);
  for (const labId of [
    'trust-boundary',
    'css-contrast',
    'event-loop',
    'git-graph',
    'react-boundary',
    'zod-query',
    'nest-pipeline',
    'postgres-lab',
    'security-webhook',
    'production-ops',
  ]) {
    assert.ok(src.includes(`'${labId}'`), `Concept lab "${labId}" missing`);
  }
});

test('editorial overhaul removes neon AI-slop hex tokens across UI source', () => {
  const files = [
    ...walkFiles(path.join(root, 'src/app')),
    ...walkFiles(path.join(root, 'src/components')),
    path.join(root, 'mdx-components.tsx'),
  ];
  const neonPattern = /#00F0FF|#8A2BE2|#7DEBFF|#C9A0FF|#B388FF/i;
  for (const file of files) {
    const rel = path.relative(root, file);
    const content = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(content, neonPattern, `Legacy neon slop color found in ${rel}`);
  }
});

test('CSS/26 editorial CSS keeps legacy wallpaper palettes, glass aliases, and reduced-motion guards', () => {
  const css = read('src/app/globals.css');
  for (const wp of ['aurora', 'ocean', 'sunset', 'sage', 'titanium']) {
    assert.ok(css.includes(`data-wallpaper="${wp}"`), `Missing wallpaper CSS selector for ${wp}`);
  }
  for (const cls of ['.liquid-glass', '.liquid-glass-elevated', '.liquid-glass-card', '.liquid-glass-pill', '.liquid-glass-island', '.liquid-glass-input', '.liquid-glass-btn-primary', '.liquid-glass-code']) {
    assert.ok(css.includes(cls), `Missing Liquid Glass utility ${cls}`);
  }
  // Editorial signature utilities
  for (const cls of ['.fnum', '.grad', '.mono-label', '.ticker', '.ed-progress', '.ed-stuck', '.ed-reveal', '.ed-gridback', '.font-display-ed', '.glass-accent-pill', '.glass-accent-text']) {
    assert.ok(css.includes(cls), `Missing editorial utility ${cls}`);
  }
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('Space Grotesk + Instrument Serif + JetBrains Mono type system, EditorialBackdrop ambience, and above-the-fold lesson flow stay wired', () => {
  const layout = read('src/app/layout.tsx');
  assert.match(
    layout,
    /import\s*\{\s*Space_Grotesk\s*,\s*Instrument_Serif\s*,\s*JetBrains_Mono\s*\}\s*from\s*'next\/font\/google'/,
  );
  assert.match(layout, /import\s*\{\s*EditorialBackdrop\s*\}\s*from\s*'@\/components\/ui\/EditorialBackdrop'/);
  assert.doesNotMatch(layout, /IosWallpaperBackdrop/);

  const shell = read('src/components/course/DocShell.tsx');
  assert.match(shell, /OnThisPageToc/);
  assert.match(shell, /xl:grid-cols-\[272px_minmax\(0,740px\)_220px\]/);

  const lab = read('src/components/course/TrackConceptLab.tsx');
  assert.match(lab, /useState\(false\)/);

  const page = read('src/app/learn/[lessonId]/page.tsx');
  const guidedBranch = page.slice(page.indexOf('const staged ='));
  const headerActionsPos = guidedBranch.indexOf('<LessonHeaderActions');
  const experienceShellPos = guidedBranch.indexOf('<LessonExperienceShell');
  const notebookPos = guidedBranch.indexOf('<LessonNotebook');
  const adjacentNavPos = guidedBranch.indexOf('Adjacent published lessons');
  assert.ok(headerActionsPos > 0 && headerActionsPos < experienceShellPos, 'LessonHeaderActions must appear in header before lesson content');
  assert.ok(notebookPos > experienceShellPos && notebookPos < adjacentNavPos, 'LessonNotebook must appear below lesson content and before Next/Prev navigation');
});
