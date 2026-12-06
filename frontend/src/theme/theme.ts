/**
 * Light and dark mode. The theme lives in one place: the class on `<html>` (`light` or `dark`),
 * which index.css reads. These are plain functions, handed their storage and system setting, so
 * tests run them without a browser.
 */

export type Theme = "light" | "dark";

/** The key under which a reader's own choice is remembered between visits. */
export const THEME_KEY = "ledger-theme";

/** The part of `localStorage` the theme uses; tests pass a small map. */
export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * The browser's storage, or `undefined` where reading it throws (blocked site data, some
 * private windows). Without storage the theme still works; it is just not remembered.
 */
export function browserStorage(): ThemeStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** The reader's saved choice if there is one, otherwise their system setting. */
export function initialTheme(storage: ThemeStorage | undefined, prefersDark: boolean): Theme {
  let stored: string | null = null;
  try {
    stored = storage?.getItem(THEME_KEY) ?? null;
  } catch {
    stored = null;
  }
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return prefersDark ? "dark" : "light";
}

/** Puts the theme on `<html>`: its class, and `color-scheme` for scrollbars and form controls. */
export function applyTheme(theme: Theme, root: HTMLElement): void {
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
}

/** The theme `<html>` shows now. */
export function currentTheme(root: HTMLElement): Theme {
  return root.classList.contains("dark") ? "dark" : "light";
}

/** Saves the reader's choice. Where storage refuses, the choice lasts this visit only. */
export function rememberTheme(theme: Theme, storage: ThemeStorage | undefined): void {
  try {
    storage?.setItem(THEME_KEY, theme);
  } catch {
    // Storage full or blocked: nothing to do, the page already shows the theme.
  }
}
