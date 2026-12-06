import { PageHeading } from "./PageHeading.tsx";

/** A page that is not built yet: its heading, and a plain note that it is coming next. */
export function Placeholder({ title, line }: { title: string; line: string }) {
  return (
    <>
      <PageHeading title={title} line={line} />
      <p className="rounded-lg border border-hairline bg-card p-6 text-muted">This page is coming next.</p>
    </>
  );
}
