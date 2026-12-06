import { fetchHealth, type Health } from "../api/health.ts";
import { useLoad } from "../data/useLoad.ts";

/** One line saying which backend release the page is talking to, or why it cannot reach it. */
export function BackendStatus({ load = fetchHealth }: { load?: () => Promise<Health> }) {
  const state = useLoad(load);

  switch (state.kind) {
    case "loading":
      return <p className="text-muted">Checking the backend…</p>;
    case "ready":
      return (
        <p className="font-mono text-sm text-muted">
          Backend {state.value.version} ({state.value.commit})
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
