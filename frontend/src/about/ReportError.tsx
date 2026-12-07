import type { LoadState } from "../data/useLoad.ts";
import { AboutSection, Prose } from "./AboutSection.tsx";
import { REPORT_LEAD, REPORT_SOON, REPORT_WHAT } from "./copy.ts";

/** The address line: the address as a link, or "coming soon" while none is set. */
function Address({ state }: { state: LoadState<string | undefined> }) {
  switch (state.kind) {
    case "loading":
      return <Prose>Loading the address…</Prose>;
    case "failed":
      return (
        <p role="alert" className="mt-4 max-w-prose text-loss">
          The address for reporting errors could not be loaded: {state.reason}.
        </p>
      );
    case "ready":
      return state.value === undefined ? (
        <Prose>{REPORT_SOON}</Prose>
      ) : (
        <Prose>
          Send it to{" "}
          <a href={`mailto:${state.value}`} className="font-medium text-accent underline underline-offset-4">
            {state.value}
          </a>
          .
        </Prose>
      );
  }
}

/**
 * How to report an error (`#report`): what to send, then where. The address is one value in
 * the data set's settings (`meta.reportAddress`), so filling it in changes no page code.
 */
export function ReportError({ state }: { state: LoadState<string | undefined> }) {
  return (
    <AboutSection id="report" title="Report an error">
      <Prose>{REPORT_LEAD}</Prose>
      <ul className="mt-2 flex max-w-prose list-disc flex-col gap-1 pl-5">
        {REPORT_WHAT.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <Address state={state} />
    </AboutSection>
  );
}
