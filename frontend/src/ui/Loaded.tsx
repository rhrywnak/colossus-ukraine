import type { ReactNode } from "react";

import type { LoadState } from "../data/useLoad.ts";

/**
 * A section's three plain states around its content: the loading line while it waits, the
 * error line (announced) if the load failed, the empty line when there is nothing to show, and
 * otherwise the content itself.
 */
export function Loaded<T>({
  state,
  loading,
  failed,
  empty,
  isEmpty,
  children,
}: {
  state: LoadState<T>;
  loading: string;
  /** The error line before the reason: "The Record could not be loaded". */
  failed: string;
  empty: string;
  isEmpty: (value: T) => boolean;
  children: (value: T) => ReactNode;
}) {
  switch (state.kind) {
    case "loading":
      return <p className="text-muted">{loading}</p>;
    case "failed":
      return (
        <p role="alert" className="text-loss">
          {failed}: {state.reason}.
        </p>
      );
    case "ready":
      return isEmpty(state.value) ? <p className="text-muted">{empty}</p> : children(state.value);
  }
}
