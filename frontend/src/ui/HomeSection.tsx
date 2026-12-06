import type { ReactNode } from "react";
import { Link } from "react-router";

/**
 * One section of Home: a named region with its `<h2>`, its content, and an optional link to the
 * page that holds all of it ("The full Record").
 */
export function HomeSection({
  id,
  title,
  more,
  children,
}: {
  id: string;
  title: string;
  more?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-14">
      <h2 id={id} className="font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em] text-balance">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
      {more && (
        <p className="mt-4">
          <Link to={more.to} className="font-medium text-accent underline underline-offset-4">
            {more.label} <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </section>
  );
}
