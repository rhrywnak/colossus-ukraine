import { initials } from "../data/voices.ts";

const SIZES = { card: "size-11 text-base", page: "size-16 text-xl" };

/**
 * A person's initials in a circle (no photos in V1). Hidden from screen readers: the name is
 * always written beside it.
 */
export function Initials({ name, size }: { name: string; size: "card" | "page" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-subtle font-semibold text-text ${SIZES[size]}`}
    >
      {initials(name)}
    </span>
  );
}
