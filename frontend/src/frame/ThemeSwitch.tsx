import { useState } from "react";

import {
  applyTheme,
  browserStorage,
  currentTheme,
  rememberTheme,
  type Theme,
  type ThemeStorage,
} from "../theme/theme.ts";

interface Props {
  /** The element that carries the theme class; `<html>` unless a test passes its own. */
  root?: HTMLElement;
  storage?: ThemeStorage | undefined;
}

/**
 * The Light/Dark switch. Its text names the mode it switches to ("Dark" in light mode). Its
 * accessible name adds " mode", so a screen reader announces "Dark mode, button"; the name
 * always contains the visible word, as WCAG 2.5.3 asks.
 */
export function ThemeSwitch({ root = document.documentElement, storage = browserStorage() }: Props) {
  const [theme, setTheme] = useState<Theme>(() => currentTheme(root));
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = next === "dark" ? "Dark" : "Light";

  const toggle = () => {
    applyTheme(next, root);
    rememberTheme(next, storage);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`${label} mode`}
      className="shrink-0 rounded-md border border-hairline bg-card px-3 py-1.5 text-xs font-medium text-text hover:bg-subtle"
    >
      {label}
    </button>
  );
}
