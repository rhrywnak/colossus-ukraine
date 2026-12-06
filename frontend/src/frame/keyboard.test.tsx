import { act, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderAt } from "../test/renderAt.tsx";
import { useScrolled } from "./useScrolled.ts";

/** What a screen reader would call the focused element. */
function focusedName(): string {
  const element = document.activeElement;
  return element?.getAttribute("aria-label") ?? element?.textContent ?? "";
}

describe("keyboard alone", () => {
  it("reaches every link and the theme switch, in reading order", async () => {
    const { user } = renderAt("/");
    const order: string[] = [];
    for (let i = 0; i < 12; i += 1) {
      await user.tab();
      order.push(focusedName());
    }
    expect(order).toEqual([
      "Skip to the content",
      "The Living Ledger, home",
      "Home",
      "The Record",
      "Withheld",
      "Public Voices",
      "The Changing Story",
      "About",
      "Dark mode",
      "Published by Roman Hrywnak",
      "How we check facts",
      "Report an error",
    ]);
  });

  it("opens a page with Enter and switches the theme with Space", async () => {
    const { router, user } = renderAt("/");
    screen.getByRole("link", { name: "Withheld" }).focus();
    await user.keyboard("{Enter}");
    expect(router.state.location.pathname).toBe("/withheld");

    screen.getByRole("button", { name: "Dark mode" }).focus();
    await user.keyboard(" ");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("has a skip link that points at the page's content, which can take focus", () => {
    renderAt("/");
    const skip = screen.getByRole("link", { name: "Skip to the content" });
    expect(skip.getAttribute("href")).toBe("#content");
    const main = screen.getByRole("main");
    expect(main.id).toBe("content");
    expect(main.tabIndex).toBe(-1);
  });
});

describe("useScrolled", () => {
  it("turns on once the reader scrolls and off back at the top", () => {
    const { result } = renderHook(() => useScrolled());
    expect(result.current).toBe(false);
    act(() => {
      window.scrollY = 120;
      window.dispatchEvent(new Event("scroll"));
    });
    expect(result.current).toBe(true);
    act(() => {
      window.scrollY = 0;
      window.dispatchEvent(new Event("scroll"));
    });
    expect(result.current).toBe(false);
  });
});
