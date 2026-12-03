// ---------------------------------------------------------------------------
// theme.js — light or dark, remembered between visits.
//
// The whole mechanism is one attribute on <html>:
//
//   <html data-theme="dark">
//
// styles.css defines every colour twice — once on :root, once on
// :root[data-theme="dark"] — so setting that attribute re-themes the entire
// app at once. No component knows which theme is on, and none needs to.
// ---------------------------------------------------------------------------

const THEME_KEY = 'tm.theme.v1';

// Dark is the default here because the app was designed for it. Remove this
// and read window.matchMedia('(prefers-color-scheme: dark)') instead if you
// would rather follow the operating system.
const DEFAULT_THEME = 'dark';

/** The saved choice, or the default. Safe when storage is unavailable. */
export function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : DEFAULT_THEME;
  } catch {
    // localStorage throws in private mode and on file:// pages.
    return DEFAULT_THEME;
  }
}

/** Apply a theme and remember it. */
export function applyTheme(theme) {
  const next = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Not being able to remember the choice is not a reason to refuse it.
  }
  return next;
}

/**
 * Apply the saved theme immediately, before React renders.
 *
 * Called at the top of the bundle rather than from a component, because a
 * component runs after the first paint — which would show one frame of the
 * wrong theme on every page load.
 */
export function initTheme() {
  return applyTheme(readTheme());
}
