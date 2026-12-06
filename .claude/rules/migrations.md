---
paths:
  - "backend/migrations/**"
  - "backend/src/repositories/**"
---

# Migrations and queries

- A change to schema or data is a **new** migration, named `YYYYMMDDHHMMSS_<what>.sql`. An applied
  migration is never edited (a hook blocks it).
- A migration that moves data proves it in a journey: rows present before, every row moved after,
  nothing lost. Say the counts when you report.
- Published facts are public, not per user. Who changed a fact (the editor) is recorded with it.
- Use `sqlx::query!` / `query_as!` for static queries, then `cargo sqlx prepare -- --all-targets`
  and commit `backend/.sqlx/`.
- A `CHECK (… IN (…))` list only for states the code implements. Sources, kinds and schemes are
  rows or settings (standard §2.8).
- All SQL lives in `src/repositories/`. Handlers and services never hold SQL.
