/**
 * The amber bar on every page that shows sample data. It cannot be dismissed: while invented
 * records are on screen, the reader is always told so. It is a named region, so a screen
 * reader can find it among the page's landmarks.
 */
export function SampleBanner() {
  return (
    <section aria-label="Sample data" className="bg-banner-bg text-banner-text">
      <p className="mx-auto max-w-7xl px-4 py-1.5 text-sm sm:px-6">
        <strong className="font-semibold">Sample data.</strong> Every name, place and number on this
        page is invented for design. Nothing here is real.
      </p>
    </section>
  );
}
