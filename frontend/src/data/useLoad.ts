import { useEffect, useState } from "react";

/** Where a load stands: still waiting, done with its value, or failed with a reason. */
export type LoadState<T> = { kind: "loading" } | { kind: "ready"; value: T } | { kind: "failed"; reason: string };

/**
 * Runs `load` once (again only if `load` itself changes) and returns where it stands. Pass a
 * function defined outside the component, so it keeps its identity between renders.
 */
export function useLoad<T>(load: () => Promise<T>): LoadState<T> {
  const [state, setState] = useState<LoadState<T>>({ kind: "loading" });

  useEffect(() => {
    // An answer that arrives after the page has gone (or after StrictMode's second run) is
    // ignored, so it never sets state on a component that is no longer there.
    let ignore = false;
    load().then(
      (value) => {
        if (!ignore) setState({ kind: "ready", value });
      },
      (error: unknown) => {
        if (!ignore) setState({ kind: "failed", reason: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => {
      ignore = true;
    };
  }, [load]);

  return state;
}
