import { confirmed } from "../data/select.ts";
import type { Strike } from "../data/types.ts";
import { SourceList } from "../ui/Sources.tsx";

/** Said on a strike's page when it lacks a second outlet, as the Record's tag says on its card. */
export const ONE_SOURCE =
  "This strike has one source so far. It is not counted in the totals until a second, independent source confirms it.";

/** A strike's "Sources" section, with the one-source note where it applies. */
export function StrikeSources({ strike }: { strike: Strike }) {
  return (
    <section aria-labelledby="sources" className="mt-10">
      <h2 id="sources" className="font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em]">
        Sources
      </h2>
      {!confirmed(strike) && (
        <p className="mt-4 rounded-lg border border-hairline bg-subtle p-4 text-sm">{ONE_SOURCE}</p>
      )}
      <SourceList sources={strike.sources} />
    </section>
  );
}
