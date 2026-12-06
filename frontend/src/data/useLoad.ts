import { useEffect, useState } from "react";

/** Where a load stands: still waiting, done with its value, or failed with a reason. */
export type LoadState<T> = { kind: "loading" } | { kind: "ready"; value: T } | { kind: "failed"; reason: string };

const LOADING = { kind: "loading" } as const;

/**
 * Runs `load` once (again only if `load` itself changes) and returns where it stands. Pass a
 * function defined outside the component, or one from `useCallback`, so it keeps its identity
 * between renders.
 *
 * Each answer is kept with the `load` that produced it. When `load` changes (a strike page whose
 * `:id` changes), the old answer is not shown for the new one: the page reads "loading" until its
 * own answer arrives, so it never shows one strike, or one "not found", under another's address.
 */
export function useLoad<T>(load: () => Promise<T>): LoadState<T> {
  const [answer, setAnswer] = useState<{ load: () => Promise<T>; state: LoadState<T> } | null>(null);

  useEffect(() => {
    // An answer that arrives after the page has gone (or after StrictMode's second run) is
    // ignored, so it never sets state on a component that is no longer there.
    let ignore = false;
    load().then(
      (value) => {
        if (!ignore) setAnswer({ load, state: { kind: "ready", value } });
      },
      (error: unknown) => {
        const reason = error instanceof Error ? error.message : String(error);
        if (!ignore) setAnswer({ load, state: { kind: "failed", reason } });
      },
    );
    return () => {
      ignore = true;
    };
  }, [load]);

  return answer !== null && answer.load === load ? answer.state : LOADING;
}
