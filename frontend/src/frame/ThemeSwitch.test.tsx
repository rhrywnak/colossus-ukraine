import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { applyTheme, initialTheme, THEME_KEY } from "../theme/theme.ts";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

const html = document.documentElement;

describe("ThemeSwitch", () => {
  it("switches light to dark and back, saying which mode it switches to", async () => {
    applyTheme("light", html);
    const user = userEvent.setup();
    render(<ThemeSwitch />);

    await user.click(screen.getByRole("button", { name: "Dark mode" }));
    expect(html.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button").textContent).toBe("Light");

    await user.click(screen.getByRole("button", { name: "Light mode" }));
    expect(html.classList.contains("dark")).toBe(false);
  });

  it("is remembered: the next visit starts in the chosen mode, whatever the system says", async () => {
    applyTheme("light", html);
    const user = userEvent.setup();
    render(<ThemeSwitch />);
    await user.click(screen.getByRole("button", { name: "Dark mode" }));

    expect(window.localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(initialTheme(window.localStorage, false)).toBe("dark");
  });

  it("starts from the mode the page already shows", () => {
    applyTheme("dark", html);
    render(<ThemeSwitch />);
    expect(screen.getByRole("button", { name: "Light mode" })).toBeTruthy();
  });
});
