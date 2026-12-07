import { Link } from "react-router";

/** The note's three sentences, word for word (UI reference, R5). */
export const NO_MOTIVES =
  "We record what people said in public, word for word, with a link. We do not judge motives. Anyone listed may reply, and replies are shown.";

/** The fixed note on Public Voices and every person page, with its link to how facts are checked (review D2). */
export function NoMotivesNote() {
  return (
    <p className="mb-8 max-w-2xl rounded-xl bg-subtle p-4 text-sm">
      {NO_MOTIVES}{" "}
      <Link to="/about" className="font-medium text-accent underline underline-offset-4">
        How we check facts
      </Link>
    </p>
  );
}
