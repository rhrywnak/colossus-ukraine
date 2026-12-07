import type { Category, Claim, Correction, Counter, Figure, Hold, Source, Statement, Strike, StrikeFilter, Voice } from "./types.ts";

/**
 * The checks every record passes before a page sees it, as `fetchHealth` checks the backend's
 * answer. Each one either returns a typed record or throws an Error that names the record and
 * the field, so a bad record shows as a section's error line and never as `undefined` on screen.
 *
 * A `Fields` is one raw record; `field(name)` reads a value and says where it came from.
 */
class Fields {
  private readonly values: Record<string, unknown>;
  private readonly name: string;

  constructor(raw: unknown, name: string) {
    this.name = name;
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`${name} is not a record`);
    }
    // The one cast: `raw` has just been checked to be a plain object.
    this.values = raw as Record<string, unknown>;
  }

  /** Throws "strike S-…: killed is not a whole number"; with no field, "claim c-01: has no source". */
  fail(field: string, what: string): never {
    throw new Error(field === "" ? `${this.name}: ${what}` : `${this.name}: ${field} ${what}`);
  }

  has(field: string): boolean {
    return this.values[field] !== undefined;
  }

  raw(field: string): unknown {
    return this.values[field];
  }

  text(field: string): string {
    const value = this.values[field];
    if (typeof value !== "string") this.fail(field, "is not text");
    return value;
  }

  /** Text that may be absent; empty text counts as absent. */
  optionalText(field: string): string | undefined {
    return this.has(field) && this.text(field) !== "" ? this.text(field) : undefined;
  }

  pattern(field: string, shape: RegExp, what: string): string {
    const value = this.text(field);
    if (!shape.test(value)) this.fail(field, `is not ${what}`);
    return value;
  }

  count(field: string): number {
    const value = this.values[field];
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
      this.fail(field, "is not a whole number");
    }
    return value;
  }

  date(field: string): string {
    const value = this.text(field);
    if (!isIsoDate(value)) this.fail(field, "is not a date (YYYY-MM-DD)");
    return value;
  }

  url(field: string): string {
    return this.pattern(field, /^https:\/\/\S+$/, "an https link");
  }

  /** A link that may be absent; empty text counts as absent. */
  optionalUrl(field: string): string | undefined {
    return this.optionalText(field) === undefined ? undefined : this.url(field);
  }

  flag(field: string): boolean {
    const value = this.values[field];
    if (typeof value !== "boolean") this.fail(field, "is not true or false");
    return value;
  }

  list(field: string): unknown[] {
    const value = this.values[field];
    if (!Array.isArray(value)) this.fail(field, "is not a list");
    return value;
  }

  /** A key that must name one of `known`. */
  category(field: string, known: Category[]): Category {
    const key = this.text(field);
    const found = known.find((category) => category.key === key);
    if (found === undefined) this.fail(field, `"${key}" is not a known category`);
    return found;
  }
}

/** True for a real calendar date written `YYYY-MM-DD` (not 2025-02-30). */
export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

/** Checks a list from the data source, record by record. */
export function checkList<T>(raw: unknown, what: string, check: (item: unknown, index: number) => T): T[] {
  if (!Array.isArray(raw)) throw new Error(`the ${what} are not a list`);
  return raw.map(check);
}

export function checkCategory(raw: unknown, index: number): Category {
  const f = new Fields(raw, `category ${String(index + 1)}`);
  return { key: f.text("key"), label: f.text("label") };
}

export function checkSource(raw: unknown, owner: string): Source {
  const f = new Fields(raw, `a source of ${owner}`);
  return {
    outlet: f.text("outlet"),
    url: f.url("url"),
    published: f.date("published"),
    archiveUrl: f.optionalUrl("archiveUrl"),
    language: f.text("language"),
  };
}

export function checkStrike(raw: unknown, categories: Category[]): Strike {
  const id = new Fields(raw, "a strike").pattern("id", /^S-\d{4}-\d{4}-\d{2}$/, "a strike id");
  const f = new Fields(raw, `strike ${id}`);
  return {
    id,
    date: f.date("date"),
    town: f.text("town"),
    region: f.text("region"),
    category: f.category("category", categories),
    weapon: f.optionalText("weapon"),
    killed: f.count("killed"),
    injured: f.count("injured"),
    children: f.count("children"),
    summary: f.text("summary"),
    sources: f.list("sources").map((source) => checkSource(source, `strike ${id}`)),
    sample: f.flag("sample"),
  };
}

export function checkHold(raw: unknown): Hold {
  const id = new Fields(raw, "a hold").pattern("id", /^H-\d{2,}$/, "a hold id");
  const f = new Fields(raw, `hold ${id}`);
  const heldSince = f.date("heldSince");
  const releasedOn = f.has("releasedOn") ? f.date("releasedOn") : undefined;
  if (releasedOn !== undefined && releasedOn < heldSince) f.fail("releasedOn", "is before heldSince");
  return {
    id,
    what: f.text("what"),
    amount: f.optionalText("amount"),
    approvedBy: f.text("approvedBy"),
    approvedOn: f.date("approvedOn"),
    paidBy: f.text("paidBy"),
    heldBy: f.text("heldBy"),
    heldSince,
    releasedOn,
    summary: f.text("summary"),
    sources: f.list("sources").map((source) => checkSource(source, `hold ${id}`)),
    sample: f.flag("sample"),
  };
}

export function checkVoice(raw: unknown, roles: Category[]): Voice {
  const slug = new Fields(raw, "a public voice").pattern("slug", /^[a-z0-9]+(-[a-z0-9]+)*$/, "a slug");
  const f = new Fields(raw, `public voice ${slug}`);
  return {
    slug,
    name: f.text("name"),
    role: f.category("role", roles),
    country: f.text("country"),
    organisation: f.text("organisation"),
    description: f.text("description"),
    reply: f.text("reply"),
    sample: f.flag("sample"),
  };
}

/**
 * A statement, joined to the voice who made it and, where it names one, the claim it echoes.
 * A `claimId` that names no claim is refused, so an "Echoes the claim" link never leads nowhere.
 */
export function checkStatement(raw: unknown, categories: Category[], voices: Voice[], claims: Claim[]): Statement {
  const id = new Fields(raw, "a statement").pattern("id", /^ST-\d{2,}$/, "a statement id");
  // Typed explicitly so that `f.fail(...)`, which never returns, narrows `voice` below.
  const f: Fields = new Fields(raw, `statement ${id}`);
  const slug = f.text("voice");
  const voice = voices.find((v) => v.slug === slug);
  if (voice === undefined) f.fail("voice", `"${slug}" is not a known public voice`);
  const claimId = f.optionalText("claimId");
  const claim = claimId === undefined ? undefined : claims.find((c) => c.id === claimId);
  if (claimId !== undefined && claim === undefined) f.fail("claimId", `"${claimId}" is not a known claim`);
  return {
    id,
    voice: { slug: voice.slug, name: voice.name, role: voice.role },
    date: f.date("date"),
    quote: f.text("quote"),
    where: f.text("where"),
    url: f.url("url"),
    // Required: a statement is shown only with its original link and an archived copy (CLAUDE.md).
    archiveUrl: f.url("archiveUrl"),
    category: f.category("category", categories),
    claim: claim === undefined ? undefined : { id: claim.id, claim: claim.claim },
    sample: f.flag("sample"),
  };
}

/** A list of sources that must not be empty: `what` says which list, for the error. */
function sourcesOf(f: Fields, field: string, owner: string, what: string): Source[] {
  const sources = f.list(field).map((source) => checkSource(source, owner));
  if (sources.length === 0) f.fail("", `has no source${what}`);
  return sources;
}

/**
 * One Changing Story claim. It needs at least one source and at least one source for what the
 * record shows. The claim is a statement, so each of its own sources needs an archived copy
 * (CLAUDE.md; R6 review D11); the record's sources may have one, as a strike's may.
 */
export function checkClaim(raw: unknown): Claim {
  const id = new Fields(raw, "a claim").pattern("id", /^c-\d{2,}$/, "a claim id");
  const f = new Fields(raw, `claim ${id}`);
  const sources = sourcesOf(f, "sources", `claim ${id}`, "");
  if (sources.some((source) => source.archiveUrl === undefined)) {
    f.fail("sources", "include one without an archived copy");
  }
  return {
    id,
    date: f.date("date"),
    by: f.text("by"),
    claim: f.text("claim"),
    quote: f.optionalText("quote"),
    sources,
    recordShows: f.text("recordShows"),
    recordSources: sourcesOf(f, "recordSources", `what the record shows on claim ${id}`, " for what the record shows"),
    sample: f.flag("sample"),
  };
}

/** Every claim. Ids must be unique: each is an anchor on `/story` and a statement's link. */
export function checkClaims(raw: unknown): Claim[] {
  const claims = checkList(raw, "claims", checkClaim);
  const seen = new Set<string>();
  for (const claim of claims) {
    if (seen.has(claim.id)) throw new Error(`claim ${claim.id}: id is used twice`);
    seen.add(claim.id);
  }
  return claims;
}

function checkFigure(raw: unknown, name: string): Figure {
  const f = new Fields(raw, name);
  return { value: f.count("value"), unit: f.text("unit") };
}

/** A link to a page of this site. It starts with one slash: "//host" would be read as another site. */
function sitePage(f: Fields, field: string): string {
  return f.pattern(field, /^\/(?!\/)\S*$/, "a page of this site");
}

/**
 * A counter shows a figure only with its source and date. One with no official figure has none
 * of the three, and no second figure either; anything in between is refused.
 */
export function checkCounter(raw: unknown): Counter {
  // The key is also its line's anchor on About (`#figure-{key}`), so it must be a plain slug.
  const key = new Fields(raw, "a counter").pattern("key", /^[a-z0-9]+(-[a-z0-9]+)*$/, "a slug");
  const f = new Fields(raw, `counter ${key}`);
  const base = { key, label: f.text("label"), link: sitePage(f, "link"), sample: f.flag("sample") };
  if (!f.has("figure")) {
    for (const field of ["second", "source", "asOf"]) {
      if (f.has(field)) f.fail(field, "is given without a figure");
    }
    return base;
  }
  if (!f.has("source")) f.fail("source", "is missing: a figure needs its source");
  if (!f.has("asOf")) f.fail("asOf", "is missing: a figure needs its date");
  const source = new Fields(f.raw("source"), `counter ${key}'s source`);
  return {
    ...base,
    figure: f.count("figure"),
    second: f.has("second") ? checkFigure(f.raw("second"), `counter ${key}'s second figure`) : undefined,
    source: { name: source.text("name"), url: source.url("url") },
    asOf: f.date("asOf"),
  };
}

/**
 * One of the Record's filters. Every category it names must be a strike category, and it must
 * cover something: some categories, or the strikes with children hurt.
 */
export function checkStrikeFilter(raw: unknown, categories: Category[]): StrikeFilter {
  const key = new Fields(raw, "a strike filter").text("key");
  // Typed explicitly so that `f.fail(...)`, which never returns, narrows `category` below.
  const f: Fields = new Fields(raw, `strike filter ${key}`);
  const covers: string[] = [];
  for (const category of f.has("categories") ? f.list("categories") : []) {
    if (typeof category !== "string" || !categories.some((known) => known.key === category)) {
      f.fail("categories", `has "${String(category)}", which is not a strike category`);
    }
    covers.push(category);
  }
  const children = f.has("children") && f.flag("children");
  if (covers.length === 0 && !children) f.fail("categories", "are empty and children is not true");
  return { key, label: f.text("label"), categories: covers, children };
}

/** The categories file: strike categories, statement categories and voice roles. */
export function checkCategories(raw: unknown): Record<"strike" | "statement" | "role", Category[]> {
  const f = new Fields(raw, "the categories");
  return {
    strike: checkList(f.raw("strike"), "strike categories", checkCategory),
    statement: checkList(f.raw("statement"), "statement categories", checkCategory),
    role: checkList(f.raw("role"), "voice roles", checkCategory),
  };
}

/**
 * The Record's filters, from the categories file. Checked on their own, so a bad filter row only
 * stops the Record's pills, not every list that reads the categories. Keys must be unique: each
 * is a pill's URL value.
 */
export function checkStrikeFilters(raw: unknown): StrikeFilter[] {
  const f = new Fields(raw, "the categories");
  const strike = checkList(f.raw("strike"), "strike categories", checkCategory);
  const filters = checkList(f.raw("strikeFilter"), "strike filters", (item) => checkStrikeFilter(item, strike));
  const seen = new Set<string>();
  for (const filter of filters) {
    if (seen.has(filter.key)) throw new Error(`strike filter ${filter.key}: key is used twice`);
    seen.add(filter.key);
  }
  return filters;
}

export function checkMeta(raw: unknown): { date: string; sample: boolean } {
  const f = new Fields(raw, "the data set");
  return { date: f.date("dataAsOf"), sample: f.flag("sample") };
}

/** One correction: its date, what changed, and a page of this site. */
export function checkCorrection(raw: unknown, index: number): Correction {
  const f = new Fields(raw, `correction ${String(index + 1)}`);
  return { date: f.date("date"), change: f.text("change"), link: sitePage(f, "link"), sample: f.flag("sample") };
}

/**
 * Where errors are reported: an e-mail address, or `undefined` while none is set (empty or
 * absent). It lives in the data set's settings, so filling it in changes one value, not a page.
 */
export function checkReportAddress(raw: unknown): string | undefined {
  const f = new Fields(raw, "the data set");
  // Spaces alone count as no address. The address goes into a `mailto:` link, so it may hold
  // only plain address characters: "?", "&" or "=" would add headers to the reader's e-mail.
  const address = f.optionalText("reportAddress")?.trim();
  if (address === undefined || address === "") return undefined;
  if (!/^[^\s@?&=/]+@[^\s@?&=/]+\.[^\s@?&=/]+$/.test(address)) {
    f.fail("reportAddress", "is not an e-mail address");
  }
  return address;
}
