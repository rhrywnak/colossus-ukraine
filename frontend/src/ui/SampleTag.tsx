/**
 * The small "SAMPLE" tag beside the footer's "Data as of" date. Cards carry no tag of their own:
 * the sample banner under the header, which cannot be dismissed, says that everything on a
 * sample page is invented (architect's ruling, R2 v6 restyle).
 */
export function SampleTag() {
  return (
    <span className="inline-block shrink-0 rounded border border-hairline px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none font-semibold tracking-wider text-muted">
      SAMPLE
    </span>
  );
}
