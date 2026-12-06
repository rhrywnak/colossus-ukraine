import { BackendStatus } from "./BackendStatus.tsx";

/**
 * The walking skeleton's only page: the site's name and the backend it talks to. It shows no
 * facts. Facts arrive with the first feature, from the API, each with its sources.
 */
export function Home() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-hairline px-6 py-5">
        <div className="mx-auto flex max-w-5xl items-center gap-4">
          <div aria-hidden="true" className="flex h-11 w-11 flex-col overflow-hidden rounded-md">
            <div className="h-1/2 bg-flag-blue" />
            <div className="h-1/2 bg-flag-gold" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold">The Living Ledger</h1>
            <p className="font-mono text-xs tracking-wider text-ink-muted">
              UKRAINE · CIVILIAN TOLL · WITHHELD SUPPORT · PUBLIC ACCOUNTABILITY
            </p>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <BackendStatus />
      </main>
    </div>
  );
}
