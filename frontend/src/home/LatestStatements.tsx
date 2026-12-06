import { Link } from "react-router";

import { listStatements } from "../data/data.ts";
import { newest } from "../data/select.ts";
import { formatDate } from "../data/time.ts";
import type { Statement } from "../data/types.ts";
import { useLoad } from "../data/useLoad.ts";
import { CARD_LINK } from "../ui/card.ts";
import { HomeSection } from "../ui/HomeSection.tsx";
import { Loaded } from "../ui/Loaded.tsx";
import { SampleTag, TagSpace } from "../ui/SampleTag.tsx";

const loadLatest = async (): Promise<Statement[]> => newest(await listStatements(), 3);

function StatementCard({ statement }: { statement: Statement }) {
  const { voice } = statement;
  return (
    <Link
      to={`/voices/${voice.slug}`}
      className={`${CARD_LINK} gap-3`}
    >
      {statement.sample && <SampleTag corner />}
      <span className="text-lg italic">
        {statement.sample && <TagSpace />}“{statement.quote}”
      </span>
      {/* Who and when sit on the card's bottom lines, level across a row of cards. */}
      <span className="mt-auto flex flex-col gap-1 pt-1">
        <span className="text-sm">
          <span className="font-semibold">{voice.name}</span>, {voice.role.label}
        </span>
        <span className="font-mono text-xs text-muted">{formatDate(statement.date)}</span>
      </span>
    </Link>
  );
}

/** Home section 5: the three newest statements, quote first, each opening its speaker's page. */
export function LatestStatements({ load = loadLatest }: { load?: () => Promise<Statement[]> }) {
  const state = useLoad(load);
  return (
    <HomeSection id="latest-statements" title="Latest public statements" more={{ to: "/voices", label: "All public voices" }}>
      <Loaded
        state={state}
        loading="Loading public statements…"
        failed="Public statements could not be loaded"
        empty="No public statements yet."
        isEmpty={(statements) => statements.length === 0}
      >
        {(statements) => (
          <ul className="grid gap-4 md:grid-cols-3">
            {statements.map((statement) => (
              <li key={statement.id}>
                <StatementCard statement={statement} />
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </HomeSection>
  );
}
