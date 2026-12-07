import { screen } from "@testing-library/react";

/**
 * The words the site never uses in its own voice (UI reference §8; R5 and R6 instructions):
 * labels of motive, loyalty or character, and calling a claim a lie. Such words may appear only
 * inside someone's own words, which `ownWords()` removes before a check.
 */
export const BANNED =
  /\b(traitors?|treason\w*|treacher\w*|puppets?|shills?|apologists?|agents?|stooges?|propagandists?|collaborators?|mouthpieces?|lackeys?|useful idiots?|sympathi[sz]ers?|\w*loyal\w*|paid by|bought|liars?|lie|lied|lies|lying|sell-?outs?|sold out)\b/i;

/** Words that say one thing caused another (CLAUDE.md: timelines, not causation). */
export const CAUSAL =
  /\b(because|led to|leads? to|leading to|result(s|ed)? in|as a result|caus(e|es|ed|ing)|due to|therefore)\b/i;

/** The page's own text, without the frame and without anyone's own words (`<q>`, `<blockquote>`). */
export function ownWords(): string {
  const main = screen.getByRole("main").cloneNode(true);
  if (!(main instanceof HTMLElement)) throw new Error("no main");
  for (const quote of main.querySelectorAll("q, blockquote")) quote.remove();
  return main.textContent;
}
