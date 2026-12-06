import { describe, expect, it } from "vitest";

import { fetchHealth } from "./health.ts";

const answer = (status: number, body: unknown) => () =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

describe("fetchHealth", () => {
  it("reads the version and commit", async () => {
    const health = await fetchHealth(answer(200, { status: "ok", version: "0.1.0", commit: "abc" }));
    expect(health).toEqual({ version: "0.1.0", commit: "abc" });
  });

  it("refuses an answer that is not a health report", async () => {
    await expect(fetchHealth(answer(200, { version: 1 }))).rejects.toThrow("not a health report");
  });

  it("names the status of a failed answer", async () => {
    await expect(fetchHealth(answer(502, {}))).rejects.toThrow("502");
  });
});
