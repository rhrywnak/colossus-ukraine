/**
 * The small tag every card showing a sample record carries (UI reference, section 5). On a card
 * it sits in the top-right corner (`corner`), out of the text's flow, so it never pushes a
 * title; the card must be `relative`, and its first line of text starts with a `TagSpace`.
 * Elsewhere (the footer) it runs inline.
 */
export function SampleTag({ corner = false }: { corner?: boolean }) {
  return (
    <span
      className={`inline-block shrink-0 rounded border border-hairline px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none font-semibold tracking-wider text-muted ${corner ? "absolute top-4 right-4" : ""}`}
    >
      SAMPLE
    </span>
  );
}

/**
 * Keeps the first line of a card's text clear of the SAMPLE tag in its corner: a small float
 * at the start of that text, so only the first line wraps short and the lines below use the
 * card's full width. Decoration only, hidden from screen readers.
 */
export function TagSpace() {
  return <span aria-hidden="true" className="float-right ml-2 h-4 w-16" />;
}
