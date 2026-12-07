import { describe, expect, it } from "vitest";

import {
  dataAsOf,
  getStrike,
  getVoice,
  listClaims,
  listCorrections,
  listCounters,
  listHolds,
  listStatements,
  listStrikes,
  listVoiceFilters,
  listVoices,
  reportAddress,
} from "./data.ts";
import { loadSample, type RawSet } from "./sample.ts";
import { confirmed } from "./select.ts";

/** The sample set with one file replaced. */
function withChange(change: Partial<RawSet>) {
  return async () => ({ ...(await loadSample()), ...change });
}

describe("the sample data keeps the sample rules", () => {
  it("has 12 strikes over three years, every category, and exactly two with one source", async () => {
    const strikes = await listStrikes();
    expect(strikes).toHaveLength(12);
    expect(new Set(strikes.map((s) => s.date.slice(0, 4)))).toEqual(new Set(["2024", "2025", "2026"]));
    expect(new Set(strikes.map((s) => s.category.label)).size).toBe(9);
    expect(strikes.filter((s) => !confirmed(s))).toHaveLength(2);
  });

  it("has 5 holds, one released", async () => {
    const holds = await listHolds();
    expect(holds).toHaveLength(5);
    expect(holds.filter((h) => h.releasedOn !== undefined)).toHaveLength(1);
  });

  it("has 8 voices with 2 to 4 statements each, using all 7 statement categories", async () => {
    const [voices, statements] = await Promise.all([listVoices(), listStatements()]);
    expect(voices).toHaveLength(8);
    for (const voice of voices) {
      const count = statements.filter((s) => s.voice.slug === voice.slug).length;
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(4);
    }
    expect(new Set(statements.map((s) => s.category.label)).size).toBe(7);
  });

  it("has 8 counters, two without a figure", async () => {
    const counters = await listCounters();
    expect(counters).toHaveLength(8);
    expect(counters.filter((c) => c.figure === undefined).map((c) => c.label)).toEqual([
      "Elderly civilians killed and injured",
      "Families who lost several members",
    ]);
  });

  it("marks every record as sample and links only to example.org", async () => {
    const raw = JSON.stringify(await loadSample());
    const links = [...raw.matchAll(/"(https?:[^"]*)"/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    expect(links.every((link) => link?.startsWith("https://example.org/"))).toBe(true);
    const records = [
      ...(await listStrikes()),
      ...(await listHolds()),
      ...(await listVoices()),
      ...(await listStatements()),
      ...(await listCounters()),
      ...(await listClaims()),
    ];
    expect(records.every((record) => record.sample)).toBe(true);
    expect(await dataAsOf()).toEqual({ date: "2026-12-01", sample: true });
  });
});

describe("the sample claims", () => {
  it("are 10, from 2014 to 2026, each with a 'record shows' line that says it is sample", async () => {
    const claims = await listClaims();
    expect(claims).toHaveLength(10);
    const years = claims.map((c) => Number(c.date.slice(0, 4)));
    expect(Math.min(...years)).toBe(2014);
    expect(Math.max(...years)).toBe(2026);
    expect(claims.every((c) => c.recordShows.startsWith("Sample record:"))).toBe(true);
  });

  it("are echoed by 7 statements, 4 of them in 'Repeats a Kremlin claim'", async () => {
    const linked = (await listStatements()).filter((s) => s.claim !== undefined);
    expect(linked).toHaveLength(7);
    expect(linked.filter((s) => s.category.label === "Repeats a Kremlin claim")).toHaveLength(4);
  });
});

describe("bad claims are refused as data errors", () => {
  it("a duplicate claim id stops the claims and the statements that link to them", async () => {
    const claims = await listClaims();
    const load = withChange({ claims: [...claims, claims[0]] });
    await expect(listClaims(load)).rejects.toThrow("claim c-01: id is used twice");
    await expect(listStatements(load)).rejects.toThrow("claim c-01: id is used twice");
  });

  it("a statement that links to no claim is refused", async () => {
    const { statements } = await loadSample();
    if (!Array.isArray(statements)) throw new Error("the statements are not a list");
    const changed: unknown[] = statements.map((s: unknown, i) =>
      i === 0 && typeof s === "object" ? { ...s, claimId: "c-99" } : s,
    );
    await expect(listStatements(withChange({ statements: changed }))).rejects.toThrow(
      'statement ST-01: claimId "c-99" is not a known claim',
    );
  });
});

describe("getStrike", () => {
  it("finds a strike by id, or answers null", async () => {
    expect((await getStrike("S-2026-1128-01"))?.town).toBe("Sample Town D");
    expect(await getStrike("S-1999-0101-01")).toBeNull();
  });
});

describe("getVoice and listVoiceFilters", () => {
  it("finds a voice by slug, or answers null", async () => {
    expect((await getVoice("minister-example-two"))?.reply).toMatch(/^Sample reply:/);
    expect(await getVoice("nobody")).toBeNull();
  });

  it("gives the 6 roles and 7 statement categories in the data's order", async () => {
    const { roles, categories } = await listVoiceFilters();
    expect(roles.map((r) => r.key)).toEqual(["official", "legislator", "academic", "analyst", "commentator", "advocate"]);
    expect(categories).toHaveLength(7);
    expect(categories.at(0)?.label).toBe("Calls for Ukraine to give up land");
  });

  it("has exactly one sample reply", async () => {
    expect((await listVoices()).filter((v) => v.reply !== "").map((v) => v.slug)).toEqual(["minister-example-two"]);
  });
});

describe("a bad record is an error, not a broken page", () => {
  it.each([undefined, ""])("refuses a statement whose archive link is %o (review D8)", async (archiveUrl) => {
    const statements = [
      {
        id: "ST-01",
        voice: "senator-example-one",
        date: "2024-03-02",
        quote: "A test quote.",
        where: "Example News interview",
        url: "https://example.org/statements/st-01",
        archiveUrl,
        category: "give-up-land",
        sample: true,
      },
    ];
    await expect(listStatements(withChange({ statements }))).rejects.toThrow("statement ST-01: archiveUrl");
  });

  it("refuses a list that is not a list", async () => {
    await expect(listHolds(withChange({ holds: {} }))).rejects.toThrow("the holds are not a list");
  });

  it("refuses a statement naming an unknown voice", async () => {
    const statements = [{ id: "ST-99", voice: "nobody", date: "2026-01-01" }];
    await expect(listStatements(withChange({ statements }))).rejects.toThrow(
      'statement ST-99: voice "nobody" is not a known public voice',
    );
  });

  it("refuses a voice with an unknown role", async () => {
    const voices = [{ slug: "example-x", name: "Example X", role: "king" }];
    await expect(listVoices(withChange({ voices }))).rejects.toThrow('role "king" is not a known category');
  });

  it("refuses a data date that is not a date", async () => {
    await expect(dataAsOf(withChange({ meta: { dataAsOf: "soon", sample: true } }))).rejects.toThrow(
      "dataAsOf is not a date",
    );
  });
});

describe("corrections and the report address", () => {
  it("has no corrections and no address in the sample", async () => {
    expect(await listCorrections()).toEqual([]);
    expect(await reportAddress()).toBeUndefined();
  });

  it("lists corrections newest first", async () => {
    const at = (date: string) => ({ date, change: `Changed on ${date}.`, link: "/record", sample: true });
    const corrections = [at("2026-10-01"), at("2026-12-01"), at("2026-11-01")];
    const dates = (await listCorrections(withChange({ corrections }))).map((c) => c.date);
    expect(dates).toEqual(["2026-12-01", "2026-11-01", "2026-10-01"]);
  });
});

describe("listStatements", () => {
  it("reads the data set once, not once for itself and again for the voices and claims", async () => {
    let calls = 0;
    const counted = () => {
      calls += 1;
      return loadSample();
    };
    expect(await listStatements(counted)).toHaveLength(21);
    expect(calls).toBe(1);
  });
});

describe("listCounters", () => {
  it("refuses two counters with one key, since each key is an anchor on About", async () => {
    const counters = [
      { key: "a", label: "A", link: "/record", sample: true },
      { key: "a", label: "B", link: "/record", sample: true },
    ];
    await expect(listCounters(withChange({ counters }))).rejects.toThrow("counter a: key is used twice");
  });
});
