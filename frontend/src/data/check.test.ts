import { describe, expect, it } from "vitest";

import {
  checkClaim,
  checkClaims,
  checkCorrection,
  checkCounter,
  checkHold,
  checkReportAddress,
  checkStatement,
  checkStrike,
  checkStrikeFilter,
  checkStrikeFilters,
  isIsoDate,
} from "./check.ts";

const HOMES = [{ key: "homes", label: "Homes" }];

const goodSource = { outlet: "Example News", url: "https://example.org/a", published: "2026-01-01", language: "en" };

const goodStrike = {
  id: "S-2026-0101-01",
  date: "2026-01-01",
  town: "Sample Town A",
  region: "Sample Region North",
  category: "homes",
  killed: 1,
  injured: 2,
  children: 0,
  summary: "A sample strike.",
  sources: [goodSource],
  sample: true,
};

describe("checkStrike", () => {
  it("reads a good strike and resolves its category", () => {
    expect(checkStrike(goodStrike, HOMES).category).toEqual({ key: "homes", label: "Homes" });
  });

  it.each([
    [{ id: "S-1" }, "a strike: id is not a strike id"],
    [{ date: "2026-02-30" }, "strike S-2026-0101-01: date is not a date"],
    [{ killed: -1 }, "strike S-2026-0101-01: killed is not a whole number"],
    [{ killed: "3" }, "strike S-2026-0101-01: killed is not a whole number"],
    [{ category: "castle" }, 'strike S-2026-0101-01: category "castle" is not a known category'],
    [{ sources: "Example News" }, "strike S-2026-0101-01: sources is not a list"],
    [{ sample: undefined }, "strike S-2026-0101-01: sample is not true or false"],
  ])("refuses %o, naming the record and field", (change, message) => {
    expect(() => checkStrike({ ...goodStrike, ...change }, HOMES)).toThrow(message);
  });

  it("reads an empty archive link as none", () => {
    const sources = [{ ...goodSource, archiveUrl: "" }];
    expect(checkStrike({ ...goodStrike, sources }, HOMES).sources[0]?.archiveUrl).toBeUndefined();
  });

  it("refuses a source link that is not https", () => {
    const sources = [{ ...goodSource, url: "http://example.org/a" }];
    expect(() => checkStrike({ ...goodStrike, sources }, HOMES)).toThrow("url is not an https link");
  });
});

describe("checkCounter", () => {
  const figure = 1000;
  const source = { name: "Example Office", url: "https://example.org/c" };
  const base = { key: "k", label: "A counter", link: "/record", sample: true };

  it("reads a counter with its figure, source and date", () => {
    const counter = checkCounter({ ...base, figure, source, asOf: "2026-11-30" });
    expect(counter.figure).toBe(1000);
    expect(counter.source).toEqual(source);
  });

  it("reads a counter with no figure, source or date", () => {
    expect(checkCounter(base)).toEqual(base);
  });

  it.each([
    [{ figure, asOf: "2026-11-30" }, "source is missing"],
    [{ figure, source }, "asOf is missing"],
    [{ source }, "source is given without a figure"],
    [{ asOf: "2026-11-30" }, "asOf is given without a figure"],
    [{ second: { value: 10, unit: "returned" } }, "second is given without a figure"],
    [{ figure: { value: 1000 }, source, asOf: "2026-11-30" }, "figure is not a whole number"],
  ])("never lets a figure through without its source and date: %o", (change, message) => {
    expect(() => checkCounter({ ...base, ...change })).toThrow(`counter k: ${message}`);
  });

  it.each(["older people", "a#b", "Civilians", ""])("refuses a key that cannot be an anchor: %o", (key) => {
    expect(() => checkCounter({ ...base, key })).toThrow("key is not a slug");
  });

  it("refuses a link that leaves the site", () => {
    for (const link of ["https://example.org", "//example.org/x"]) {
      expect(() => checkCounter({ ...base, link })).toThrow("link is not a page of this site");
    }
  });
});

describe("checkCorrection", () => {
  const good = { date: "2026-11-30", change: "A sample change.", link: "/record/S-2026-1128-01", sample: true };

  it("reads a correction", () => {
    expect(checkCorrection(good, 0)).toEqual(good);
  });

  it.each([
    [{ date: "30 November" }, "date is not a date"],
    [{ change: undefined }, "change is not text"],
    [{ link: "https://example.org/x" }, "link is not a page of this site"],
    [{ link: "//example.org/x" }, "link is not a page of this site"],
    [{ sample: "yes" }, "sample is not true or false"],
  ])("refuses a bad correction: %o", (change, message) => {
    expect(() => checkCorrection({ ...good, ...change }, 1)).toThrow(`correction 2: ${message}`);
  });
});

describe("checkReportAddress", () => {
  it.each([{}, { reportAddress: "" }])("is undefined while no address is set: %o", (meta) => {
    expect(checkReportAddress({ dataAsOf: "2026-12-01", sample: true, ...meta })).toBeUndefined();
  });

  it("reads an e-mail address", () => {
    expect(checkReportAddress({ reportAddress: "errors@example.org" })).toBe("errors@example.org");
  });

  it("treats an address of spaces alone as none", () => {
    expect(checkReportAddress({ reportAddress: "   " })).toBeUndefined();
  });

  it.each(["errors", "errors@example", "https://example.org/report", "a b@example.org", "a@b.org?cc=c@d.org"])(
    "refuses %s, which is not an e-mail address",
    (reportAddress) => {
      expect(() => checkReportAddress({ reportAddress })).toThrow("reportAddress is not an e-mail address");
    },
  );
});

describe("isIsoDate", () => {
  it.each([
    ["2024-02-29", true],
    ["2025-02-29", false],
    ["2026-13-01", false],
    ["2026-1-01", false],
  ])("%s → %s", (value, ok) => {
    expect(isIsoDate(value)).toBe(ok);
  });
});

describe("checkHold", () => {
  it("refuses a release dated before the hold began", () => {
    const raw = {
      id: "H-01",
      what: "Sample package",
      approvedBy: "Example Congress",
      approvedOn: "2025-01-01",
      paidBy: "Example Country B",
      heldBy: "Example Office",
      heldSince: "2025-06-10",
      releasedOn: "2025-01-01",
      summary: "A sample hold.",
      sources: [],
      sample: true,
    };
    expect(() => checkHold(raw)).toThrow("hold H-01: releasedOn is before heldSince");
  });
});

describe("checkStrikeFilter", () => {
  const CARE = [
    { key: "hospital", label: "Hospital" },
    { key: "school", label: "School" },
  ];

  it("reads a filter by categories, and one by children", () => {
    expect(checkStrikeFilter({ key: "care", label: "Care", categories: ["hospital", "school"] }, CARE)).toEqual({
      key: "care",
      label: "Care",
      categories: ["hospital", "school"],
      children: false,
    });
    expect(checkStrikeFilter({ key: "children", label: "Children", children: true }, CARE)).toEqual({
      key: "children",
      label: "Children",
      categories: [],
      children: true,
    });
  });

  it.each([
    [{ key: "care", label: "Care", categories: ["castle"] }, 'strike filter care: categories has "castle", which is not a strike category'],
    [{ key: "care", label: "Care", categories: [3] }, 'strike filter care: categories has "3", which is not a strike category'],
    [{ key: "care", label: "Care", categories: [] }, "strike filter care: categories are empty and children is not true"],
    [{ key: "care", label: "Care", children: false }, "strike filter care: categories are empty and children is not true"],
    [{ key: "care", categories: ["school"] }, "strike filter care: label is not text"],
  ])("refuses %o, naming the filter and field", (raw, message) => {
    expect(() => checkStrikeFilter(raw, CARE)).toThrow(message);
  });
});

describe("checkStrikeFilters", () => {
  const strike = [{ key: "homes", label: "Homes" }];
  const homes = { key: "homes", label: "Homes", categories: ["homes"] };

  it("refuses two filters with one key", () => {
    expect(() => checkStrikeFilters({ strike, strikeFilter: [homes, homes] })).toThrow(
      "strike filter homes: key is used twice",
    );
  });

  it("reads the filters without needing the other category lists", () => {
    expect(checkStrikeFilters({ strike, strikeFilter: [homes] })).toHaveLength(1);
  });
});

const archived = { ...goodSource, archiveUrl: "https://example.org/archive/a" };

const goodClaim = {
  id: "c-01",
  date: "2014-03-04",
  by: "Spokesperson Example",
  claim: "A sample claim.",
  quote: "Sample words.",
  sources: [archived],
  recordShows: "Sample record: a sample line.",
  recordSources: [goodSource],
  sample: true,
};

describe("checkClaim", () => {
  it("reads a good claim, with its quote and both sets of sources", () => {
    const claim = checkClaim(goodClaim);
    expect(claim.quote).toBe("Sample words.");
    expect(claim.sources).toHaveLength(1);
    expect(claim.recordSources).toHaveLength(1);
  });

  it("reads a claim with no quote", () => {
    expect(checkClaim({ ...goodClaim, quote: undefined }).quote).toBeUndefined();
  });

  it.each([
    [{ sources: [] }, "claim c-01: has no source"],
    [{ recordSources: [] }, "claim c-01: has no source for what the record shows"],
    [{ sources: [goodSource] }, "claim c-01: sources include one without an archived copy"],
    [{ id: "C7" }, "a claim: id is not a claim id"],
    [{ date: "2014-02-30" }, "claim c-01: date is not a date"],
    [{ recordShows: undefined }, "claim c-01: recordShows is not text"],
    [{ sources: undefined }, "claim c-01: sources is not a list"],
  ])("refuses %o, naming the claim and what is wrong", (change, message) => {
    expect(() => checkClaim({ ...goodClaim, ...change })).toThrow(message);
  });
});

describe("checkClaims", () => {
  it("reads distinct ids", () => {
    expect(checkClaims([goodClaim, { ...goodClaim, id: "c-02" }]).map((c) => c.id)).toEqual(["c-01", "c-02"]);
  });

  it("refuses an id used twice", () => {
    expect(() => checkClaims([goodClaim, { ...goodClaim, id: "c-02" }, goodClaim])).toThrow(
      "claim c-01: id is used twice",
    );
  });
});

describe("checkStatement's claim link", () => {
  const LAND = [{ key: "give-up-land", label: "Calls for Ukraine to give up land" }];
  const voice = {
    slug: "senator-example-one",
    name: "Senator Example One",
    role: { key: "legislator", label: "Legislator" },
    country: "Example Country A",
    organisation: "Example Senate",
    description: "A sample legislator.",
    reply: "",
    sample: true,
  };
  const claims = [checkClaim(goodClaim)];
  const statement = {
    id: "ST-04",
    voice: "senator-example-one",
    date: "2024-03-02",
    quote: "Sample words.",
    where: "Example News interview",
    url: "https://example.org/s",
    archiveUrl: "https://example.org/archive/s",
    category: "give-up-land",
    sample: true,
  };

  it("joins the claim it names", () => {
    const read = checkStatement({ ...statement, claimId: "c-01" }, LAND, [voice], claims);
    expect(read.claim).toEqual({ id: "c-01", claim: "A sample claim." });
  });

  it("reads no claimId, or an empty one, as no claim", () => {
    expect(checkStatement(statement, LAND, [voice], claims).claim).toBeUndefined();
    expect(checkStatement({ ...statement, claimId: "" }, LAND, [voice], claims).claim).toBeUndefined();
  });

  it("refuses a claimId that names no claim", () => {
    expect(() => checkStatement({ ...statement, claimId: "c-99" }, LAND, [voice], claims)).toThrow(
      'statement ST-04: claimId "c-99" is not a known claim',
    );
  });
});
