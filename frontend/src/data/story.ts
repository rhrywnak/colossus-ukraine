import { byId } from "./select.ts";
import type { Claim, Statement, Voice } from "./types.ts";

/** A public voice as "Repeated by" lists it: a name that links to the person's page. */
export type VoiceRef = Pick<Voice, "slug" | "name">;

/** One entry of the Changing Story: a claim and the voices whose statements echo it. */
export interface StoryEntry {
  claim: Claim;
  repeatedBy: VoiceRef[];
}

/**
 * The Changing Story's timeline: every claim, oldest first (ties by id), each with the public
 * voices whose statements link to it. A voice is listed once however many of their statements
 * link to the claim, in the order of their earliest such statement, ties by name (R6 review D4).
 * Both directions come from the same links, so "Repeated by" and "Echoes the claim" always agree.
 */
export function storyEntries(claims: Claim[], statements: Statement[]): StoryEntry[] {
  const ordered = [...claims].sort((a, b) => a.date.localeCompare(b.date) || byId(a.id, b.id));
  return ordered.map((claim) => {
    const echoes = statements
      .filter((statement) => statement.claim?.id === claim.id)
      .sort((a, b) => a.date.localeCompare(b.date) || a.voice.name.localeCompare(b.voice.name));
    const repeatedBy: VoiceRef[] = [];
    for (const { voice } of echoes) {
      if (!repeatedBy.some((listed) => listed.slug === voice.slug)) {
        repeatedBy.push({ slug: voice.slug, name: voice.name });
      }
    }
    return { claim, repeatedBy };
  });
}

/** Where a claim sits on the Changing Story: `/story#c-07`. */
export function claimAnchor(id: string): string {
  return `/story#${id}`;
}
