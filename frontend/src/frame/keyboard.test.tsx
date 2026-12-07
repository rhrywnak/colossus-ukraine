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
  it("reaches the frame's links, the theme switch and About's links, in reading order", async () => {
    const { user } = renderAt("/about");
    await screen.findByText("Total civilians killed and injured");
    const order: string[] = [];
    for (let i = 0; i < 18; i += 1) {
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
      // About's own links: the counters' sources (two counters have none).
      "Example Monitoring Office, source of Total civilians killed and injured",
      "Example Ombudsman Office, source of Children killed and injured",
      "Example Children's Registry, source of Children forcibly deported",
      "Example Statistics Office, source of Civilians living under occupation",
      "Example Ombudsman Office, source of Prisoners of war and civilian detainees",
      "Example Reconstruction Agency, source of Civilian infrastructure hit",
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

/** Tabs through the whole page and returns what was focused, in order. */
async function tabThrough(user: ReturnType<typeof renderAt>["user"], stops: number): Promise<Element[]> {
  const reached: Element[] = [];
  for (let i = 0; i < stops; i += 1) {
    await user.tab();
    if (document.activeElement) reached.push(document.activeElement);
  }
  return reached;
}

describe("keyboard alone on Public Voices", () => {
  it("reaches every pill, card and link on /voices, in reading order", async () => {
    const { user } = renderAt("/voices");
    await screen.findByRole("status");
    const everyStop = [...document.querySelectorAll("a[href], button")];
    // 9 frame stops, the note's link, 7 + 4 + 8 pills, 8 cards, 3 footer links.
    expect(everyStop).toHaveLength(40);
    expect(await tabThrough(user, everyStop.length)).toEqual(everyStop);
  });

  it("reaches every link on a person page, in reading order", async () => {
    const { user } = renderAt("/voices/example-host-three");
    await screen.findByRole("heading", { level: 2, name: "Statements" });
    const everyStop = [...document.querySelectorAll("a[href], button")];
    // 9 frame stops, the back link, the note's link, 4 × 2 statement links, 1 echo link,
    // "Report it", 3 footer links.
    expect(everyStop).toHaveLength(24);
    expect(await tabThrough(user, everyStop.length)).toEqual(everyStop);
  });
});

describe("keyboard alone on the Changing Story", () => {
  it("reaches every link on /story, in reading order", async () => {
    const { user } = renderAt("/story");
    await screen.findByRole("list", { name: "Claims, oldest first" });
    const everyStop = [...document.querySelectorAll("a[href], button")];
    // 9 frame stops, the note's link; per claim "Link to this claim", 1 source and 2 record
    // sources each with an archived copy (10 × 7 = 70); 7 "Repeated by" names; 3 footer links.
    expect(everyStop).toHaveLength(90);
    expect(await tabThrough(user, everyStop.length)).toEqual(everyStop);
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
