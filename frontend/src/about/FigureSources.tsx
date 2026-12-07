import { formatDate } from "../data/time.ts";
import type { Counter } from "../data/types.ts";
import type { LoadState } from "../data/useLoad.ts";
import { Loaded } from "../ui/Loaded.tsx";
import { AboutSection, Prose } from "./AboutSection.tsx";
import { FIGURES_LINE, NO_OFFICIAL_FIGURE } from "./copy.ts";

/** The anchor of a counter's line, which its Home card links to: `figure-elderly`. */
export function figureAnchor(key: string): string {
  return `figure-${key}`;
}

/** A counter's line: its label, then its source and date, or that it has no official figure. */
function FigureLine({ counter }: { counter: Counter }) {
  const { source, asOf } = counter;
  return (
    // `tabIndex={-1}`: a Home card's link lands here and moves focus to it (useScrollToAnchor).
    <li id={figureAnchor(counter.key)} tabIndex={-1} className="border-t border-hairline py-4 outline-none last:border-b">
      <p className="font-semibold">{counter.label}</p>
      {/* check.ts lets a counter have its figure, source and date together, or none of them. */}
      {source !== undefined && asOf !== undefined ? (
        <p className="mt-1 max-w-prose">
          Source:{" "}
          <a
            href={source.url}
            rel="noreferrer"
            aria-label={`${source.name}, source of ${counter.label}`}
            className="font-medium text-accent underline underline-offset-4"
          >
            {source.name}
          </a>
          , {/* The date never breaks across lines, as on Home's cards. */}
          <span className="whitespace-nowrap">as of {formatDate(asOf)}.</span>
        </p>
      ) : (
        <p className="mt-1 max-w-prose text-muted">{NO_OFFICIAL_FIGURE}</p>
      )}
    </li>
  );
}

/** Where each Home counter's figure comes from, in Home's order (`#figures`). */
export function FigureSources({ state }: { state: LoadState<Counter[]> }) {
  return (
    <AboutSection id="figures" title="Where the figures come from">
      <Prose>{FIGURES_LINE}</Prose>
      <div className="mt-4">
        <Loaded
          state={state}
          loading="Loading the sources of the figures…"
          failed="The sources of the figures could not be loaded"
          empty="No figures yet."
          isEmpty={(counters) => counters.length === 0}
        >
          {(counters) => (
            <ul aria-label="The home page's counters">
              {counters.map((counter) => (
                <FigureLine key={counter.key} counter={counter} />
              ))}
            </ul>
          )}
        </Loaded>
      </div>
    </AboutSection>
  );
}
