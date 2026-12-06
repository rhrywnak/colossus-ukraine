import { HumanCost } from "./HumanCost.tsx";
import { LatestStatements } from "./LatestStatements.tsx";
import { LatestStrikes } from "./LatestStrikes.tsx";
import { Opening } from "./Opening.tsx";
import { WithheldNow } from "./WithheldNow.tsx";

/** The Home page: the opening, then its four sections, each loading its own data. */
export function Home() {
  return (
    <>
      <Opening />
      <HumanCost />
      <WithheldNow />
      <LatestStrikes />
      <LatestStatements />
    </>
  );
}
