import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { ClockContext } from "../data/clock.tsx";
import { listHolds, listStrikes } from "../data/data.ts";
import type { Hold, Strike } from "../data/types.ts";
import { hold } from "../test/records.ts";
import { HumanCost } from "./HumanCost.tsx";
import { LatestStatements } from "./LatestStatements.tsx";
import { LatestStrikes } from "./LatestStrikes.tsx";
import { WithheldNow } from "./WithheldNow.tsx";

/** One section alone, inside a router (its links need one) on 6 December 2026. */
function renderSection(section: ReactNode) {
  const router = createMemoryRouter([{ path: "*", element: section }]);
  render(
    <ClockContext.Provider value={() => new Date("2026-12-06T12:00:00")}>
      <RouterProvider router={router} />
    </ClockContext.Provider>,
  );
}

const never = () => new Promise<never>(() => undefined);
const broken = () => Promise.reject(new Error("strike S-1: killed is not a whole number"));
const nothing = () => Promise.resolve([]);

describe("each Home section's loading, empty and error lines", () => {
  it("the Human Cost", async () => {
    renderSection(<HumanCost load={never} />);
    expect(screen.getByText("Loading the figures…")).toBeTruthy();
    renderSection(<HumanCost load={nothing} />);
    expect(await screen.findByText("No figures yet.")).toBeTruthy();
    renderSection(<HumanCost load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      "The figures could not be loaded: strike S-1: killed is not a whole number.",
    );
  });

  it("Withheld now", async () => {
    renderSection(<WithheldNow load={never} />);
    expect(screen.getByText("Loading withheld support…")).toBeTruthy();
    const released = hold({ id: "H-01", heldSince: "2024-01-01", releasedOn: "2024-02-01" });
    renderSection(<WithheldNow load={() => Promise.resolve([[released], []])} />);
    expect(await screen.findByText("No support is being held back now.")).toBeTruthy();
    expect(screen.queryByText("Civilians killed in the same period (from The Record)")).toBeNull();
    renderSection(<WithheldNow load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Withheld support could not be loaded: ");
  });

  it("Latest in the Record", async () => {
    renderSection(<LatestStrikes load={never} />);
    expect(screen.getByText("Loading the Record…")).toBeTruthy();
    renderSection(<LatestStrikes load={nothing} />);
    expect(await screen.findByText("No strikes in the Record yet.")).toBeTruthy();
    renderSection(<LatestStrikes load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toContain("The Record could not be loaded: ");
  });

  it("Latest public statements", async () => {
    renderSection(<LatestStatements load={never} />);
    expect(screen.getByText("Loading public statements…")).toBeTruthy();
    renderSection(<LatestStatements load={nothing} />);
    expect(await screen.findByText("No public statements yet.")).toBeTruthy();
    renderSection(<LatestStatements load={broken} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Public statements could not be loaded: ");
  });
});

describe("the same-period line follows the longest current hold", () => {
  it("moves to the next hold's start when the oldest is released", async () => {
    const load = async (): Promise<[Hold[], Strike[]]> => {
      const holds = (await listHolds()).map((h) => (h.id === "H-02" ? { ...h, releasedOn: "2026-12-01" } : h));
      return [holds, await listStrikes()];
    };
    renderSection(<WithheldNow load={load} />);
    expect(await screen.findByText("Since 10 June 2025, when the longest current hold began.")).toBeTruthy();
    // Confirmed strikes from 10 June 2025: 0 + 20 + 10 + 10 + 10 + 20.
    expect(screen.getByText("70")).toBeTruthy();
  });
});
