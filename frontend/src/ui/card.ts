/**
 * The surface of a card that is one link, as in the v6 demo: hairline border on the card
 * colour, a faint shadow, 20 px padding, and on hover a small lift and the accent border (no
 * lift under reduced motion). Only the lift and border animate, so a theme switch changes the
 * card's colours at once, with the page.
 */
export const CARD_SURFACE =
  "rounded-xl border border-hairline bg-card p-5 shadow-xs transition-[translate,border-color] hover:-translate-y-0.5 hover:border-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/** A card laid out as one column filling its grid cell. */
export const CARD_LINK = `${CARD_SURFACE} flex h-full flex-col`;

/** A small label, date or footnote: JetBrains Mono in the muted colour (v6's label style). */
export const MONO_LABEL = "font-mono text-xs font-semibold tracking-wider text-muted uppercase";
