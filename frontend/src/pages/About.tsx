import { BackendStatus } from "./BackendStatus.tsx";
import { Placeholder } from "./Placeholder.tsx";

/** About: a placeholder until R7, with the backend's release line from F0 small at the bottom. */
export function About() {
  return (
    <>
      <Placeholder
        title="About"
        line="Who publishes this site, how its facts are checked, and how to report an error."
      />
      <div className="mt-16 text-sm">
        <BackendStatus />
      </div>
    </>
  );
}
