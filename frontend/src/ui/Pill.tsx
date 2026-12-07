import type { ReactNode } from "react";
import { Link } from "react-router";

// Only the border animates (on hover): a colour transition would also fade the focus ring in.
const PILL =
  "inline-block rounded-full border px-3.5 py-1.5 text-sm font-medium transition-[border-color] motion-reduce:transition-none";
const OFF = "border-hairline bg-card text-text hover:border-accent";
// The accent fill with the card colour on it: white on blue in light mode, graphite on gold in dark.
const ON = "border-accent bg-accent text-card";

/**
 * One filter pill, as a list item: a plain link to its choice's URL (so the keyboard reaches it,
 * it opens in a new tab and reloading keeps the choice), marked `aria-current` and filled when it
 * is the choice shown. Shared by The Record and Public Voices.
 */
export function Pill({ to, current, label }: { to: string; current: boolean; label: string }) {
  return (
    <li>
      <Link to={to} aria-current={current ? "true" : undefined} className={`${PILL} ${current ? ON : OFF}`}>
        {label}
      </Link>
    </li>
  );
}

/** A labelled row of pills: `label` names the group for screen readers ("Filter by year"). */
export function PillRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <ul className="flex flex-wrap gap-2">{children}</ul>
    </div>
  );
}
