import { describe, expect, it } from "vitest";

import { applyTheme, currentTheme, initialTheme, rememberTheme, THEME_KEY, type ThemeStorage } from "./theme.ts";

function memory(initial: Record<string, string> = {}): ThemeStorage & { saved: Record<string, string> } {
  const saved = { ...initial };
  return {
    saved,
    getItem: (key) => saved[key] ?? null,
    setItem: (key, value) => {
      saved[key] = value;
    },
  };
}

const refusing: ThemeStorage = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("blocked");
  },
};

describe("initialTheme", () => {
  it("follows the system on a first visit", () => {
    expect(initialTheme(memory(), true)).toBe("dark");
    expect(initialTheme(memory(), false)).toBe("light");
  });

  it("prefers the reader's saved choice over the system", () => {
    expect(initialTheme(memory({ [THEME_KEY]: "light" }), true)).toBe("light");
    expect(initialTheme(memory({ [THEME_KEY]: "dark" }), false)).toBe("dark");
  });

  it("ignores a saved value it does not know", () => {
    expect(initialTheme(memory({ [THEME_KEY]: "sepia" }), true)).toBe("dark");
  });

  it("follows the system when storage is missing or refuses", () => {
    expect(initialTheme(undefined, true)).toBe("dark");
    expect(initialTheme(refusing, false)).toBe("light");
  });
});

describe("applyTheme and rememberTheme", () => {
  it("puts the theme on the element", () => {
    const root = document.createElement("html");
    applyTheme("dark", root);
    expect(currentTheme(root)).toBe("dark");
    expect(root.style.colorScheme).toBe("dark");
    applyTheme("light", root);
    expect(currentTheme(root)).toBe("light");
    expect(root.classList.contains("dark")).toBe(false);
  });

  it("saves the choice, and does not throw where storage refuses", () => {
    const storage = memory();
    rememberTheme("dark", storage);
    expect(storage.saved[THEME_KEY]).toBe("dark");
    expect(() => {
      rememberTheme("dark", refusing);
    }).not.toThrow();
  });
});
