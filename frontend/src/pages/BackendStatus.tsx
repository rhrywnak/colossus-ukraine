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
    load().then(
      (health) => {
        setState({ kind: "ready", health });
      },
      (error: unknown) => {
        setState({ kind: "failed", reason: error instanceof Error ? error.message : String(error) });
      },
    );
  }, [load]);

  switch (state.kind) {
    case "loading":
      return <p className="text-ink-muted">Checking the backend…</p>;
    case "ready":
      return (
        <p className="font-mono text-sm text-ink-muted">
          Backend {state.health.version} ({state.health.commit})
        </p>
      );
    case "failed":
      return (
        <p role="alert" className="text-red-800">
          The backend cannot be reached: {state.reason}.
        </p>
      );
  }
}
