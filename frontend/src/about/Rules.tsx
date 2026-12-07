import { AboutSection, Prose } from "./AboutSection.tsx";
import { CHECKS, INDEPENDENT, NOT_THIS, PRIVACY, PUBLISHER, PURPOSE, SAMPLE_EXCEPTION } from "./copy.ts";

/** Who publishes the site (`#publisher`). */
export function Publisher() {
  return (
    <AboutSection id="publisher" title="Who publishes it">
      <Prose>{PUBLISHER}</Prose>
      <Prose>{INDEPENDENT}</Prose>
    </AboutSection>
  );
}

/** What the site is for, and what it is not (`#purpose`). */
export function Purpose() {
  return (
    <AboutSection id="purpose" title="What it is for">
      <Prose>{PURPOSE}</Prose>
      <Prose>{NOT_THIS}</Prose>
    </AboutSection>
  );
}

/** The rules as shown: the first one gains the sample sentence while the data is sample data. */
export function checkItems(sample: boolean): { lead: string; text: string }[] {
  return CHECKS.map((rule, index) => (index === 0 && sample ? { ...rule, text: `${rule.text} ${SAMPLE_EXCEPTION}` } : rule));
}

/**
 * How facts are checked (`#checks`): one rule per item, its lead in bold. The sentence about
 * sample data follows the data set's own flag, as the banner does, so it goes when the sample
 * does (R7 review).
 */
export function Checks({ sample }: { sample: boolean }) {
  return (
    <AboutSection id="checks" title="How we check facts">
      <ul className="mt-4 flex max-w-prose list-disc flex-col gap-3 pl-5">
        {checkItems(sample).map(({ lead, text }) => (
          <li key={lead}>
            <strong className="font-semibold">{lead}</strong> {text}
          </li>
        ))}
      </ul>
    </AboutSection>
  );
}

/** What the site keeps about a reader: nothing but the theme (`#privacy`). */
export function Privacy() {
  return (
    <AboutSection id="privacy" title="Privacy">
      <Prose>{PRIVACY.join(" ")}</Prose>
    </AboutSection>
  );
}
