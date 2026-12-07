import type { ReactNode } from "react";

import { MONO_LABEL } from "../ui/card.ts";

/** A section's heading: Inter Tight bold, as on every page; `small` for "Site status" (review D7). */
const H2 = "font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em]";

/**
 * One section of About: an `<h2>` and an anchor id, so other pages can link straight to it
 * (`/about#report`). `tabIndex={-1}` lets the page move focus to it on arrival
 * (useScrollToAnchor) without making it a tab stop; it shows no ring of its own.
 */
export function AboutSection({
  id,
  title,
  small = false,
  children,
}: {
  id: string;
  title: string;
  small?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-heading`} className="mt-12 outline-none">
      <h2 id={`${id}-heading`} className={small ? MONO_LABEL : H2}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** A paragraph at a comfortable reading measure (review D9). */
export function Prose({ children }: { children: ReactNode }) {
  return <p className="mt-4 max-w-prose">{children}</p>;
}
