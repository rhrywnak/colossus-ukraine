import { Note } from "./Note.tsx";

/** The note's three sentences, word for word (UI reference, R5). */
export const NO_MOTIVES =
  "We record what people said in public, word for word, with a link. We do not judge motives. Anyone listed may reply, and replies are shown.";

/**
 * The fixed note on Public Voices and every person page. Public Voices gives it a reading width;
 * on a person page it fills the column, as wide as the reply box and the statements.
 */
export function NoMotivesNote({ className }: { className?: string }) {
  return <Note className={className}>{NO_MOTIVES}</Note>;
}
