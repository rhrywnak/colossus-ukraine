/**
 * The surface of a card that is one link: hairline border on the card colour, padding, and on
 * hover a small lift and the accent border (no lift under reduced motion). Only the lift,
 * border and shadow animate, so a theme switch changes the card's colours at once, with the
 * page. `relative` holds the SAMPLE tag in the corner.
 */
export const CARD_SURFACE =
  "relative rounded-xl border border-hairline bg-card p-5 transition-[translate,border-color,box-shadow] hover:-translate-y-0.5 hover:border-accent hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/** A card laid out as one column filling its grid cell. */
export const CARD_LINK = `${CARD_SURFACE} flex h-full flex-col`;
