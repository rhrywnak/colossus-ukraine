import { Link } from "react-router";

import { formatDate } from "../data/time.ts";
import type { Correction } from "../data/types.ts";
import type { LoadState } from "../data/useLoad.ts";
import { Loaded } from "../ui/Loaded.tsx";
import { AboutSection, Prose } from "./AboutSection.tsx";
import { CORRECTIONS, NO_CORRECTIONS } from "./copy.ts";

const LINK = "font-medium text-accent underline underline-offset-4";

/** One correction: the date standing alone, what changed, and the page it changed. */
function CorrectionItem({ correction }: { correction: Correction }) {
  const date = formatDate(correction.date);
  return (
    <li className="border-t border-hairline py-4 last:border-b">
      <p className="font-mono text-xs text-muted">{date}</p>
      <p className="mt-1 max-w-prose">{correction.change}</p>
      <p className="mt-1">
        <Link to={correction.link} aria-label={`See the page corrected on ${date}`} className={LINK}>
          See the corrected page
        </Link>
      </p>
    </li>
  );
}

/** How corrections work, and the list of them, newest first (`#corrections`). */
export function Corrections({ state }: { state: LoadState<Correction[]> }) {
  return (
    <AboutSection id="corrections" title="Corrections">
      <Prose>{CORRECTIONS}</Prose>
      <div className="mt-4">
        <Loaded
          state={state}
          loading="Loading the corrections…"
          failed="The corrections could not be loaded"
          empty={NO_CORRECTIONS}
          isEmpty={(corrections) => corrections.length === 0}
        >
          {(corrections) => (
            <ul aria-label="Corrections, newest first">
              {corrections.map((correction, index) => (
                // Two corrections may share a date and a page, so the key adds the position.
                <CorrectionItem key={`${String(index)}-${correction.date}`} correction={correction} />
              ))}
            </ul>
          )}
        </Loaded>
      </div>
    </AboutSection>
  );
}
