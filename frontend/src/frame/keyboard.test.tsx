import { act, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { homeLoaded, renderAt } from "../test/renderAt.tsx";
import { useScrolled } from "./useScrolled.ts";

/** What a screen reader would call the focused element. */
function focusedName(): string {
  const element = document.activeElement;
  return element?.getAttribute("aria-label") ?? element?.textContent ?? "";
}

describe("keyboard alone", () => {
  it("reaches the frame's links and the theme switch, in reading order", async () => {
    // A page with no links of its own, so the frame's stops run straight into the footer's.
    const { user } = renderAt("/withheld");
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

describe("keyboard alone on Home", () => {
  it("reaches every link on Home, in reading order", async () => {
    const { user } = renderAt("/");
    await homeLoaded();
    const everyStop = [...document.querySelectorAll("a[href], button")];
    // 9 frame stops, 8 counters, 3 + 3 cards, 3 "all …" links, 3 footer links.
    expect(everyStop).toHaveLength(29);
    const reached: Element[] = [];
    for (let i = 0; i < everyStop.length; i += 1) {
      await user.tab();
      if (document.activeElement) reached.push(document.activeElement);
    }
    expect(reached).toEqual(everyStop);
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
