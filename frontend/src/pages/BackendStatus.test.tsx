import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BackendStatus } from "./BackendStatus.tsx";

describe("BackendStatus", () => {
  it("names the backend's release", async () => {
    render(<BackendStatus load={() => Promise.resolve({ version: "0.1.0", commit: "abc123" })} />);
    expect(await screen.findByText("Backend 0.1.0 (abc123)")).toBeTruthy();
  });

  it("says why the backend cannot be reached", async () => {
    render(<BackendStatus load={() => Promise.reject(new Error("the backend answered 502"))} />);
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("the backend answered 502");
  });
});
