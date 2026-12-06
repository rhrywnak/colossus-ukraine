/**
 * The tag on a strike with fewer than two sources from different outlets (`confirmed()` is
 * false). It uses the sample banner's amber pair, which passes contrast in both themes.
 */
export function NeedsSecondSource() {
  return (
    <span className="inline-block w-fit rounded bg-banner-bg px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-banner-text uppercase">
      Needs a second source
    </span>
  );
}
