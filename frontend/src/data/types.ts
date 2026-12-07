/**
 * The records the site shows (UI reference, section 6). Every record says whether it is sample
 * data, so a card can carry its "SAMPLE" tag. Lists that vary (categories, roles, counters) are
 * data, not unions here: a category is whatever `categories.json`, and later the database, holds.
 */

/** A label the reader sees, with the key records use to name it. */
export interface Category {
  key: string;
  label: string;
}

/**
 * One of the Record's filters (a pill after "All"): the strike categories it covers, or, for
 * "Children", every strike in which children were killed or injured. Which categories a pill
 * covers is data, so a new grouping needs no code.
 */
export interface StrikeFilter {
  key: string;
  label: string;
  categories: string[];
  children: boolean;
}

/** Where a fact was published. */
export interface Source {
  outlet: string;
  url: string;
  /** `YYYY-MM-DD` */
  published: string;
  archiveUrl?: string;
  language: string;
}

/** One attack on civilians. Whether it is confirmed is worked out from `sources` (select.ts). */
export interface Strike {
  /** `S-YYYY-MMDD-NN` */
  id: string;
  date: string;
  town: string;
  region: string;
  category: Category;
  weapon?: string;
  killed: number;
  injured: number;
  children: number;
  summary: string;
  sources: Source[];
  sample: boolean;
}

/** Support for Ukraine that was approved or paid for, then held back. */
export interface Hold {
  /** `H-NN` */
  id: string;
  what: string;
  amount?: string;
  approvedBy: string;
  approvedOn: string;
  paidBy: string;
  heldBy: string;
  heldSince: string;
  /** Absent while the hold is ongoing. */
  releasedOn?: string;
  summary: string;
  sources: Source[];
  sample: boolean;
}

/** A public figure whose statements the site records. */
export interface Voice {
  slug: string;
  name: string;
  role: Category;
  country: string;
  organisation: string;
  description: string;
  /** Their reply, or empty when none was received. */
  reply: string;
  sample: boolean;
}

/** One public statement, word for word, with the voice who made it. */
export interface Statement {
  /** `ST-NN` */
  id: string;
  voice: Pick<Voice, "slug" | "name" | "role">;
  date: string;
  quote: string;
  where: string;
  url: string;
  /** Required: a statement without an archived copy is refused as a data error. */
  archiveUrl: string;
  category: Category;
  /** The Changing Story claim it echoes, where one is linked. */
  claim?: Pick<Claim, "id" | "claim">;
  sample: boolean;
}

/**
 * One claim in the Changing Story: what a Kremlin official or state outlet said, when it was
 * first said, and what the record shows instead, each with its own sources.
 */
export interface Claim {
  /** `c-NN`, also the claim's anchor on `/story`. */
  id: string;
  /** The date it was first made. */
  date: string;
  /** Who made it: an official or a state outlet. */
  by: string;
  /** The claim in one sentence, in the site's words. */
  claim: string;
  /** Their own words, where there are some. */
  quote?: string;
  /** At least one, each with an archived copy: a claim is a statement (review D11). */
  sources: Source[];
  /** What the record shows instead, in one or two sentences. */
  recordShows: string;
  /** At least one. */
  recordSources: Source[];
  sample: boolean;
}

/** A second figure with what it counts: 1,000 "returned". */
export interface Figure {
  value: number;
  unit: string;
}

/**
 * One Human Cost counter. A counter with no official figure has no `figure`, `source` or
 * `asOf` at all: the checks in check.ts refuse a figure without its source and date.
 */
export interface Counter {
  key: string;
  label: string;
  /** The page that holds its detail, such as `/record?filter=children`. */
  link: string;
  /** The main figure. Its label says what is counted, so it carries no unit. */
  figure?: number;
  second?: Figure;
  source?: { name: string; url: string };
  asOf?: string;
  sample: boolean;
}

/**
 * One public correction: when it was made, what changed, and the page it changed. The list is
 * shown on About; an error is fixed, dated and left visible (CLAUDE.md).
 */
export interface Correction {
  /** `YYYY-MM-DD` */
  date: string;
  /** What changed, in one or two sentences. */
  change: string;
  /** The page it changed, such as `/record/S-2026-1128-01`. */
  link: string;
  sample: boolean;
}

/** The date the whole data set is as of. */
export interface DataDate {
  date: string;
  sample: boolean;
}
