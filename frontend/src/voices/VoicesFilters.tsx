import type { Category } from "../data/types.ts";
import { voicesSearch, type VoicesQuery } from "../data/voices.ts";
import { Pill, PillRow } from "../ui/Pill.tsx";

/** The pills' choices as plain values: a role key, a country name, a category key, or `null` for All. */
interface Choice {
  role: string | null;
  country: string | null;
  category: string | null;
}

/** Public Voices' address for a choice: `/voices` or `/voices?role=…&country=…&category=…`. */
function voicesTo({ role, country, category }: Choice): string {
  return `/voices${voicesSearch(role, country, category)}`;
}

/**
 * Public Voices' three rows of pills: role, country and statement category, each starting with
 * its "All" pill. The roles and countries are those of the people listed; the categories are all
 * seven. A pill keeps the other two rows' choices, so the three combine.
 */
export function VoicesFilters({
  roles,
  countries,
  categories,
  query,
}: {
  roles: Category[];
  countries: string[];
  categories: Category[];
  query: VoicesQuery;
}) {
  const chosen: Choice = { role: query.role?.key ?? null, country: query.country, category: query.category?.key ?? null };
  return (
    <div className="mb-6 flex flex-col gap-3">
      <PillRow label="Filter by role">
        <Pill to={voicesTo({ ...chosen, role: null })} current={chosen.role === null} label="All roles" />
        {roles.map((role) => (
          <Pill
            key={role.key}
            to={voicesTo({ ...chosen, role: role.key })}
            current={chosen.role === role.key}
            label={role.label}
          />
        ))}
      </PillRow>
      <PillRow label="Filter by country">
        <Pill to={voicesTo({ ...chosen, country: null })} current={chosen.country === null} label="All countries" />
        {countries.map((country) => (
          <Pill key={country} to={voicesTo({ ...chosen, country })} current={chosen.country === country} label={country} />
        ))}
      </PillRow>
      <PillRow label="Filter by statement category">
        <Pill to={voicesTo({ ...chosen, category: null })} current={chosen.category === null} label="All statements" />
        {categories.map((category) => (
          <Pill
            key={category.key}
            to={voicesTo({ ...chosen, category: category.key })}
            current={chosen.category === category.key}
            label={category.label}
          />
        ))}
      </PillRow>
    </div>
  );
}
