import { cleanup, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { listVoices } from "../data/data.ts";
import { renderAt } from "../test/renderAt.tsx";

/** "slug → claim id" pairs, sorted, so two sets of links can be compared. */
type Pairs = string[];

/** What every person page links to: one pair per "Echoes the claim" link, with the link's text. */
async function echoLinks(): Promise<{ pairs: Pairs; texts: Map<string, string> }> {
  const pairs = new Set<string>();
  const texts = new Map<string, string>();
  for (const voice of await listVoices()) {
    renderAt(`/voices/${voice.slug}`);
    await screen.findByRole("heading", { level: 2, name: "Statements" });
    for (const line of screen.queryAllByText("Echoes the claim:")) {
      const link = within(line.parentElement ?? document.body).getByRole("link");
      const href = link.getAttribute("href") ?? "";
      expect(href).toMatch(/^\/story#c-\d{2,}$/);
      const id = href.replace("/story#", "");
      pairs.add(`${voice.slug} → ${id}`);
      texts.set(id, link.textContent);
    }
    cleanup();
  }
  return { pairs: [...pairs].sort(), texts };
}

/** What /story lists: one pair per "Repeated by" name, and each claim's heading by its id. */
async function repeatedBy(): Promise<{ pairs: Pairs; headings: Map<string, string> }> {
  renderAt("/story");
  const list = await screen.findByRole("list", { name: "Claims, oldest first" });
  const pairs: string[] = [];
  const headings = new Map<string, string>();
  for (const item of [...list.children]) {
    if (!(item instanceof HTMLElement)) continue;
    headings.set(item.id, within(item).getByRole("heading", { level: 2 }).textContent);
    const names = within(item).queryByRole("list", { name: "Repeated by" });
    for (const link of names === null ? [] : within(names).getAllByRole("link")) {
      pairs.push(`${(link.getAttribute("href") ?? "").replace("/voices/", "")} → ${item.id}`);
    }
  }
  cleanup();
  return { pairs: pairs.sort(), headings };
}

describe("'Repeated by' and 'Echoes the claim' on the pages", () => {
  it("match in both directions, and each echo link lands on the claim it names", async () => {
    const echoes = await echoLinks();
    const story = await repeatedBy();
    // Every echo link is listed under its claim, and every name under a claim has an echo link.
    expect(story.pairs).toEqual(echoes.pairs);
    expect(echoes.pairs).toHaveLength(7);
    // Each echo link's #c-NN is a claim on /story, and the link's words are that claim's.
    for (const [id, text] of echoes.texts) {
      expect(story.headings.get(id)).toBe(text);
    }
  });
});
