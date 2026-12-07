import { useEffect } from "react";

/** The site's name, the last part of every tab title. */
export const SITE_NAME = "The Living Ledger";

/** A page's tab title: "The Record — The Living Ledger", or the site's name alone for Home. */
export function tabTitle(title: string): string {
  return title === SITE_NAME ? SITE_NAME : `${title} — ${SITE_NAME}`;
}

/**
 * The heading every page opens with: a bold Inter Tight title, one plain sentence under it saying
 * what the page is (optional: a strike's page shows its facts there instead), and the tab title.
 * The title is set on `document.title`, which keeps the one `<title>` in index.html (React 19's `<title>` element would add a second one to `<head>`).
 */
export function PageHeading({ title, line, spaced = true }: { title: string; line?: string; spaced?: boolean }) {
  useEffect(() => {
    document.title = tabTitle(title);
  }, [title]);

  // `spaced: false` leaves the space under the heading to the caller (a person page sets the
  // heading beside an initials circle, and spaces the row as a whole).
  return (
    <div className={spaced ? "mb-8" : undefined}>
      <h1 className="font-display text-4xl leading-[1.1] font-bold tracking-[-0.01em] text-balance">{title}</h1>
      {line !== undefined && <p className="mt-3 max-w-2xl text-lg text-muted">{line}</p>}
    </div>
  );
}
