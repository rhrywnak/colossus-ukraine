import { useEffect, useState } from "react";

import { fetchHealth, type Health } from "../api/health.ts";

type State =
  | { kind: "loading" }
  | { kind: "ready"; health: Health }
  | { kind: "failed"; reason: string };

/** One line saying which backend release the page is talking to, or why it cannot reach it. */
export function BackendStatus({ load = fetchHealth }: { load?: () => Promise<Health> }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    // An answer that arrives after the page has gone (or after StrictMode's second run) is
    // ignored, so it never sets state on a component that is no longer there.
    let ignore = false;
    load().then(
      (health) => {
        if (!ignore) setState({ kind: "ready", health });
      },
      (error: unknown) => {
        if (!ignore) setState({ kind: "failed", reason: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => {
      ignore = true;
    };
  }, [load]);

  switch (state.kind) {
    case "loading":
      return <p className="text-muted">Checking the backend…</p>;
    case "ready":
      return (
        <p className="font-mono text-sm text-muted">
          Backend {state.health.version} ({state.health.commit})
        </p>
      );
    case "failed":
      return (
        <p role="alert" className="text-loss">
          The backend cannot be reached: {state.reason}.
        </p>
      );
  }
}
