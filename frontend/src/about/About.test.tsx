import { render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { listCounters } from "../data/data.ts";
import { loadSample, type Loader, type RawSet } from "../data/sample.ts";
import { formatDate } from "../data/time.ts";
import { Layout } from "../frame/Layout.tsx";
import { renderAt } from "../test/renderAt.tsx";
import { About } from "./About.tsx";
import { NO_CORRECTIONS, NO_OFFICIAL_FIGURE, REPORT_SOON, SAMPLE_EXCEPTION } from "./copy.ts";

const BANNER = /Every record on this site \(names, places, sources and numbers\) is invented for design\./;

/** The sample set with some fields changed. */
function changed(change: (raw: RawSet) => Partial<RawSet>): Loader {
  return async () => {
    const raw = await loadSample();
    return { ...raw, ...change(raw) };
  };
}

/** The sample set with some settings in `meta.json` changed. */
function withMeta(extra: Record<string, unknown>): Loader {
  return changed((raw) => ({ meta: { ...(typeof raw.meta === "object" ? raw.meta : {}), ...extra } }));
}

/** Renders `/about` in the frame, both reading the data set from `load`. */
function renderAbout(load: Loader, path = "/about") {
  const router = createMemoryRouter(
    [{ element: <Layout load={load} />, children: [{ path: "about", handle: { sample: true }, element: <About load={load} /> }] }],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
}

/** Records which elements `scrollIntoView` is called on. */
function spyScroll(): Element[] {
  const scrolled: Element[] = [];
  vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (this: Element) {
    scrolled.push(this);
  });
  return scrolled;
}

/** Waits until every list on About has its data. */
async function aboutLoaded(): Promise<void> {
  await screen.findByRole("list", { name: "The home page's counters" });
  await screen.findByText(NO_CORRECTIONS);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("About", () => {
  it("has its heading, tab title and eight sections in order, each with its own anchor", async () => {
    renderAt("/about");
    await aboutLoaded();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("About");
    expect(document.title).toBe("About — The Living Ledger");
    const sections = screen.getAllByRole("heading", { level: 2 }).map((h) => [h.textContent, h.closest("section")?.id]);
    expect(sections).toEqual([
      ["Who publishes it", "publisher"],
      ["What it is for", "purpose"],
      ["How we check facts", "checks"],
      ["Corrections", "corrections"],
      ["Report an error", "report"],
      ["Where the figures come from", "figures"],
      ["Privacy", "privacy"],
      ["Site status", "status"],
    ]);
    expect(screen.getByText("The Living Ledger is published by Roman Hrywnak.")).toBeTruthy();
  });

  it("gives every Home counter a line, in Home's order, with its source and date or the note", async () => {
    renderAt("/about");
    const list = await screen.findByRole("list", { name: "The home page's counters" });
    const counters = await listCounters();
    const items = within(list).getAllByRole("listitem");
    expect(items.map((item) => item.id)).toEqual(counters.map((counter) => `figure-${counter.key}`));
    counters.forEach((counter, index) => {
      const line = within(items[index] ?? document.body);
      expect(line.getByText(counter.label)).toBeTruthy();
      if (counter.source === undefined || counter.asOf === undefined) {
        expect(line.getByText(NO_OFFICIAL_FIGURE)).toBeTruthy();
        expect(line.queryByRole("link")).toBeNull();
      } else {
        const link = line.getByRole("link", { name: `${counter.source.name}, source of ${counter.label}` });
        expect(link.getAttribute("href")).toBe(counter.source.url);
        expect(items[index]?.textContent).toContain(`, as of ${formatDate(counter.asOf)}.`);
      }
    });
  });

});

describe("About: links land on their sections", () => {
  it("is where each Home counter that links to About lands: its own line", async () => {
    for (const counter of await listCounters()) {
      if (counter.link.startsWith("/about")) expect(counter.link).toBe(`/about#figure-${counter.key}`);
    }
    const scrolled = spyScroll();
    const { router, user } = renderAt("/");
    await user.click(await screen.findByRole("link", { name: /Elderly civilians killed and injured/ }));
    expect(router.state.location.pathname).toBe("/about");
    await waitFor(() => {
      expect(document.activeElement?.id).toBe("figure-elderly");
    });
    expect(scrolled.map((element) => element.id)).toEqual(["figure-elderly"]);
  });

  it.each(["checks", "report", "publisher", "figures"])("/about#%s brings its section into view and focuses it", async (id) => {
    const scrolled = spyScroll();
    renderAt(`/about#${id}`);
    await waitFor(() => {
      expect(document.activeElement?.id).toBe(id);
    });
    expect(scrolled.map((element) => element.id)).toEqual([id]);
  });

  it("is where a note's 'How we check facts' lands, on its section", async () => {
    const { router, user } = renderAt("/voices");
    await user.click(within(screen.getByRole("main")).getByRole("link", { name: "How we check facts" }));
    expect(router.state.location.hash).toBe("#checks");
    await waitFor(() => {
      expect(document.activeElement?.id).toBe("checks");
    });
  });
});

describe("About: reporting an error", () => {
  it("says the address is coming soon while none is set", async () => {
    renderAt("/about");
    const report = within(await screen.findByRole("region", { name: "Report an error" }));
    expect(await report.findByText(REPORT_SOON)).toBeTruthy();
    expect(report.queryByRole("link")).toBeNull();
  });

  it("shows the address from the data, as a link, once it is set", async () => {
    renderAbout(withMeta({ reportAddress: "errors@example.org" }));
    const link = await screen.findByRole("link", { name: "errors@example.org" });
    expect(link.getAttribute("href")).toBe("mailto:errors@example.org");
    expect(screen.queryByText(REPORT_SOON)).toBeNull();
  });

  it("shows an error, not a broken link, when the address is not an address", async () => {
    renderAbout(withMeta({ reportAddress: "not an address" }));
    expect((await screen.findByText(/The address for reporting errors could not be loaded/)).textContent).toContain(
      "reportAddress is not an e-mail address",
    );
  });
});

describe("About: corrections", () => {
  it("says there are none yet in the sample", async () => {
    renderAt("/about");
    expect(await screen.findByText(NO_CORRECTIONS)).toBeTruthy();
  });

  it("lists a correction with its date, what changed and a link to the page", async () => {
    const correction = {
      date: "2026-11-30",
      change: "A sample correction: the injured count on this strike was changed from 4 to 5.",
      link: "/record/S-2026-1128-01",
      sample: true,
    };
    renderAbout(changed(() => ({ corrections: [correction] })));
    const list = await screen.findByRole("list", { name: "Corrections, newest first" });
    const item = within(within(list).getByRole("listitem"));
    expect(item.getByText("30 November 2026")).toBeTruthy();
    expect(item.getByText(correction.change)).toBeTruthy();
    const link = item.getByRole("link", { name: "See the page corrected on 30 November 2026" });
    expect(link.getAttribute("href")).toBe("/record/S-2026-1128-01");
    expect(link.textContent).toBe("See the corrected page");
    expect(screen.queryByText(NO_CORRECTIONS)).toBeNull();
  });
});

describe("About: the sample sentence follows the data set's sample flag, as the banner does", () => {
  it("shows both while the data set is sample data", async () => {
    renderAbout(loadSample);
    await aboutLoaded();
    expect(screen.getByText(new RegExp(SAMPLE_EXCEPTION.slice(0, 40)))).toBeTruthy();
    expect(screen.getByText(BANNER)).toBeTruthy();
  });

  it("shows neither once the data set is not sample data", async () => {
    renderAbout(withMeta({ sample: false }));
    await aboutLoaded();
    await waitFor(() => {
      expect(screen.queryByText(BANNER)).toBeNull();
    });
    expect(screen.getByRole("region", { name: "How we check facts" }).textContent).not.toContain("sample");
  });
});
