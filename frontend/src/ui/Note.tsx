import type { ReactNode } from "react";
import { Link } from "react-router";

/**
 * A page's fixed note: a subtle panel of small text under the heading, ending with the link to
 * how facts are checked (`/about#checks`) (R5 and R6 review D2). It has no width of its own: the caller sets one
 * (`max-w-2xl` on Public Voices), or the note fills its column, so it shares one width with the
 * blocks above and below it (R6 carry-over 1).
 */
export function Note({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <p className={`mb-8 rounded-xl bg-subtle p-4 text-sm ${className}`}>
      {children}{" "}
      <Link to="/about#checks" className="font-medium text-accent underline underline-offset-4">
        How we check facts
      </Link>
    </p>
  );
}
