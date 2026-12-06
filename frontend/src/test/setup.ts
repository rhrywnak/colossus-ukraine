import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

beforeEach(() => {
  // jsdom does no layout and has no scrollIntoView; the nav calls it when a link takes focus.
  Element.prototype.scrollIntoView = () => undefined;
  // index.html sets lang="en"; jsdom's empty document does not.
  document.documentElement.lang = "en";
  // About asks the backend for its release. Pages under test get a healthy answer, so no test
  // reaches the network; BackendStatus's own tests pass their own `load`.
  vi.stubGlobal("fetch", () =>
    Promise.resolve(new Response(JSON.stringify({ status: "ok", version: "0.1.0", commit: "test" }))),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.documentElement.className = "";
  document.documentElement.style.colorScheme = "";
  window.localStorage.clear();
});
