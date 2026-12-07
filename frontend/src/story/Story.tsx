import { listClaims, listStatements } from "../data/data.ts";
import { storyEntries, type StoryEntry } from "../data/story.ts";
import { useLoad } from "../data/useLoad.ts";
import { useScrollToAnchor } from "../frame/useScrollToAnchor.ts";
import { PageHeading } from "../pages/PageHeading.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { Note } from "../ui/Note.tsx";
import { ClaimEntry } from "./ClaimEntry.tsx";

/** The note's two sentences, word for word (R6 instructions). */
export const STORY_NOTE =
  "Each claim is shown with the date it was first made, who made it and a source. Under it is what the record shows instead.";

const loadStory = async (): Promise<StoryEntry[]> => {
  const [claims, statements] = await Promise.all([listClaims(), listStatements()]);
  return storyEntries(claims, statements);
};

/**
 * The Changing Story (`/story`): every claim on one vertical timeline, oldest first. Heading,
 * note and timeline share one column and one left edge; the timeline's rail is its left edge.
 */
export function Story({ load = loadStory }: { load?: () => Promise<StoryEntry[]> }) {
  const state = useLoad(load);
  useScrollToAnchor(state.kind === "ready" ? state.value.map((entry) => entry.claim.id) : null);

  return (
    <div className="max-w-3xl">
      <PageHeading
        title="The Changing Story"
        line="How the Kremlin's reasons for the war have changed, in its own words."
      />
      <Note>{STORY_NOTE}</Note>
      <Loaded
        state={state}
        loading="Loading the Changing Story…"
        failed="The Changing Story could not be loaded"
        empty="No claims recorded yet."
        isEmpty={(entries) => entries.length === 0}
      >
        {(entries) => (
          <ol aria-label="Claims, oldest first" className="border-l border-hairline">
            {entries.map((entry) => (
              <ClaimEntry key={entry.claim.id} entry={entry} />
            ))}
          </ol>
        )}
      </Loaded>
    </div>
  );
}
