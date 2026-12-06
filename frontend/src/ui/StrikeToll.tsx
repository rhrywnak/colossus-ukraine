import { includingChildren } from "../data/record.ts";
import { formatCount } from "../data/time.ts";
import type { Strike } from "../data/types.ts";

/**
 * A strike's toll on one line, as in the v6 demo: "20 killed · 50 injured", the numbers in
 * Newsreader bold, killed in loss red and injured in amber. With `withChildren`, the Record adds
 * ", including 5 children" (nothing when no child was hurt): the children are among the killed
 * and injured, not a third count.
 */
export function StrikeToll({
  strike,
  withChildren = false,
  className = "",
}: {
  strike: Strike;
  withChildren?: boolean;
  className?: string;
}) {
  return (
    <span className={`text-sm ${className}`}>
      <span className="text-loss">
        <span className="font-serif text-xl font-bold">{formatCount(strike.killed)}</span> killed
      </span>{" "}
      ·{" "}
      <span className="text-injured">
        <span className="font-serif text-xl font-bold">{formatCount(strike.injured)}</span> injured
      </span>
      {withChildren && includingChildren(strike.children)}
    </span>
  );
}
