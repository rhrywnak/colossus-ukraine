import { Link } from "react-router";

import { statementCount, type PersonCardData } from "../data/voices.ts";
import { CARD_SURFACE } from "../ui/card.ts";
import { Initials } from "../ui/Initials.tsx";

/**
 * The card's three rows, shared with every card in its row of the grid (CSS subgrid, as the
 * Withheld cards): who, the quote, and the count. So in each row of cards the quotes start on one
 * line and the counts sit on one line, the last line of every card, however the names wrap or
 * however long each quote is. The card spans the three rows of its `<li>` (`PersonList`).
 */
const CARD = `${CARD_SURFACE} row-span-3 grid grid-rows-subgrid gap-y-0`;

/**
 * One person on Public Voices, as a single link to their page: initials, name, role and country,
 * the quote (cut to two lines), and the number of their statements. `search` (the list's current
 * filter) travels in the router's state, so the page's "Back to Public Voices" returns to it.
 */
export function PersonCard({ card, search }: { card: PersonCardData; search: string }) {
  const { voice, count, quote } = card;
  return (
    <Link to={`/voices/${voice.slug}`} state={{ search }} className={CARD}>
      <span className="flex items-center gap-3">
        <Initials name={voice.name} size="card" />
        <span className="flex flex-col">
          <span className="font-semibold">{voice.name}</span>
          <span className="text-sm text-muted">
            {voice.role.label} · {voice.country}
          </span>
        </span>
      </span>
      {/* A <q> marks the person's own words; its marks are written out, so it shows no extra pair. */}
      <q className="mt-4 line-clamp-2 font-serif text-lg leading-snug italic before:content-none after:content-none">
        “{quote.quote}”
      </q>
      <span className="mt-4 font-mono text-xs text-muted">{statementCount(count)}</span>
    </Link>
  );
}

/**
 * The grid of person cards: one column, two from 768 px, three from 1024 px. Each item spans three
 * rows shared with its neighbours (subgrid). The list has no row gap, since a gap would also open
 * inside each card; the space between rows of cards is each item's bottom margin, and the list's
 * negative margin takes back the last row's (as the Withheld list).
 */
export function PersonList({ cards, search }: { cards: PersonCardData[]; search: string }) {
  return (
    <ul className="-mb-4 grid gap-x-4 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <li key={card.voice.slug} className="row-span-3 mb-4 grid grid-rows-subgrid gap-y-0">
          <PersonCard card={card} search={search} />
        </li>
      ))}
    </ul>
  );
}
