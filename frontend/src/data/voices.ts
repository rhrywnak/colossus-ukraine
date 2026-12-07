import { newest } from "./select.ts";
import type { Category, Statement, Voice } from "./types.ts";

/**
 * Public Voices' choices, as plain functions so each can be tested alone: who is listed, which
 * pills there are, how the reader's choice is read from and written to the URL
 * (`?role=legislator&country=Example+Country+A&category=stop-aid`), and the card each person gets.
 */

/** One person and their statements, newest first. */
export interface Person {
  voice: Voice;
  statements: Statement[];
}

/** What the reader has chosen. `null` means "All": no narrowing. */
export interface VoicesQuery {
  role: Category | null;
  country: string | null;
  category: Category | null;
}

/** One card on the list: the person, how many statements they have, and the quote it shows. */
export interface PersonCardData {
  voice: Voice;
  count: number;
  quote: Statement;
}

/**
 * Every voice that has at least one statement, each with their statements newest first. A voice
 * with none is left out of the list (its page still loads), since the list shows statements.
 */
export function people(voices: Voice[], statements: Statement[]): Person[] {
  return voices
    .map((voice) => {
      const own = statements.filter((statement) => statement.voice.slug === voice.slug);
      return { voice, statements: newest(own, own.length) };
    })
    .filter((person) => person.statements.length > 0);
}

/** The roles of the people listed, in the data's order. */
export function rolesInUse(listed: Person[], roles: Category[]): Category[] {
  const used = new Set(listed.map((person) => person.voice.role.key));
  return roles.filter((role) => used.has(role.key));
}

/** The countries of the people listed, A to Z. */
export function countriesInUse(listed: Person[]): string[] {
  return [...new Set(listed.map((person) => person.voice.country))].sort((a, b) => a.localeCompare(b, "en"));
}

/**
 * The reader's choice from the URL. A role, country or category the site does not have (a typo,
 * an old link) reads as "All", without an error.
 */
export function readVoicesQuery(
  params: URLSearchParams,
  roles: Category[],
  countries: string[],
  categories: Category[],
): VoicesQuery {
  const country = params.get("country");
  return {
    role: roles.find((role) => role.key === params.get("role")) ?? null,
    country: country !== null && countries.includes(country) ? country : null,
    category: categories.find((category) => category.key === params.get("category")) ?? null,
  };
}

/** The search part of the URL for a choice: `""` when all three are "All", so it is plain `/voices`. */
export function voicesSearch(role: string | null, country: string | null, category: string | null): string {
  const params = new URLSearchParams();
  if (role !== null) params.set("role", role);
  if (country !== null) params.set("country", country);
  if (category !== null) params.set("category", category);
  const search = params.toString();
  return search === "" ? "" : `?${search}`;
}

/**
 * The cards for the reader's choice. A person shows under a category when at least one of their
 * statements has it, and their card then quotes the newest such statement (review D3); otherwise
 * it quotes their newest. The count is always their total. Ordered by the quoted statement's
 * date, latest first, then by name (review D4).
 */
export function voicesList(listed: Person[], { role, country, category }: VoicesQuery): PersonCardData[] {
  const cards: PersonCardData[] = [];
  for (const { voice, statements } of listed) {
    if (role !== null && voice.role.key !== role.key) continue;
    if (country !== null && voice.country !== country) continue;
    const quote = statements.find((statement) => category === null || statement.category.key === category.key);
    if (quote !== undefined) cards.push({ voice, count: statements.length, quote });
  }
  return cards.sort(
    (a, b) => b.quote.date.localeCompare(a.quote.date) || a.voice.name.localeCompare(b.voice.name, "en"),
  );
}

/** The first letter of a word, if it has one. */
function firstLetter(word: string): string {
  return /\p{L}/u.exec(word)?.[0] ?? "";
}

/**
 * The letters in a person's initials circle: the first letter of the name's first and last words
 * ("Dr. Placeholder Analyst" → "DA"), or one letter for a one-word name. Titles are not skipped,
 * since a list of titles would be a fixed list in code (review D5).
 */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((word) => firstLetter(word) !== "");
  const first = words.at(0) ?? "";
  const last = words.length > 1 ? (words.at(-1) ?? "") : "";
  return `${firstLetter(first)}${firstLetter(last)}`.toUpperCase();
}

/** "Showing 8 people", "Showing 1 person". */
export function showingPeople(count: number): string {
  return `Showing ${String(count)} ${count === 1 ? "person" : "people"}`;
}

/** "3 statements", "1 statement". */
export function statementCount(count: number): string {
  return `${String(count)} ${count === 1 ? "statement" : "statements"}`;
}
