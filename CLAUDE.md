# CLAUDE.md — colossus-ukraine

The Living Ledger — Ukraine: a public record of Russia's war on Ukrainian civilians, beside the
record of those who withhold Ukraine's support. Rust (axum) backend in `backend/`, React +
TypeScript frontend in `frontend/`. The primary user owns it; you build it with him directly.

Goal and plans (reference, not a reading list): `~/Documents/colossus-ukraine/UKRAINE_GOAL_v1`,
`UKRAINE_SETUP_PLAN_v2`, `CODE_STANDARD_v2.3`. Features and their "done" checks:
`docs/FEATURES.md`. Where we are: `docs/PROGRESS.md`.

## How a piece of work runs

1. The primary user names one feature from `docs/FEATURES.md`.
2. Anything beyond a small change: plan in plan mode and wait for his word. Say what it adds,
   what it could break, and roughly how many lines.
3. Build it with tests. Run the checks below and show each command with its result.
4. Start the site (`./scripts/dev-local.sh start`) and look at the page yourself: does it meet
   the feature's "done" check?
5. Run `/code-review` (a fresh reviewer). Fix faults of correctness, not taste.
6. Commit on a branch named for the feature. Mark the feature built in `docs/FEATURES.md`; add
   two lines to `docs/PROGRESS.md` (done, next).
7. Tell him in a few lines what changed and what he will see. He tries it and merges.

A decision record (problem, two options plus "do nothing", the cost to undo) only for a choice
that cannot be undone: a public URL, a schema others depend on, a crate that shapes the code.

## What never happens (hooks, deny rules and CI enforce these)

- You never push, merge, tag, rebase or bump a version, and never run `ssh` or `ansible`.
  The primary user releases and deploys, DEV only, through Semaphore.
- **Nothing in this project touches PROD.**
- No secrets read or written: no `.env` files, keys or tokens.
- Schema and data change only by a new migration; an applied migration is never edited.
- No `unwrap`, `expect`, `panic!`, `unsafe`, `println!`, glob imports or panicking indexing
  outside tests (Cargo.toml lints).
- The safeguard files (`CLAUDE.md`, `.claude/`, `.github/`, `scripts/check-size.py`,
  `clippy.toml`, `deny.toml`, `rust-toolchain.toml`) are changed by the primary user only.

## What you judge

- **Every fact on the site has its sources.** Strikes need two from different outlets; a
  statement needs its original link and an archived copy. No invented data that names real
  places or people; sample data uses invented ones and says "sample" on screen.
- **Statements, not motives; timelines, not causation.** Code and copy show what was said or
  done and when. They never claim intent or that one event caused another.
- **Nothing that varies is fixed in code.** Categories, outlets, countries and counters are rows
  or settings, not enums, unless the code itself implements the list.
- **Start small.** No code "for later"; every mechanism is used by a page today.
- **Teach.** The primary user is learning Rust. Where a pattern is new, a `## Rust Learning:`
  doc comment says why it is used. Longer notes go in `docs/learning/`, keyed to the file.
- **Every claim names its evidence** (`file:line`, or a command and its output). "I don't know"
  is a correct answer.

## Commands

Backend (in `backend/`; toolchain pinned by `rust-toolchain.toml`):

```bash
cargo fmt --all --check
cargo clippy --all-targets --locked -- -D warnings
cargo test --locked
RUSTDOCFLAGS="-D warnings" cargo doc --no-deps --locked
```

Frontend (in `frontend/`, Node 24): `npm ci` · `npx tsc --noEmit` · `npm run lint` ·
`npx vitest run` · `npx vite build`.

Repo: `python3 scripts/check-size.py` · `python3 scripts/check-tests.py` ·
`python3 .claude/hooks/test_hooks.py` · `./scripts/dev-local.sh start|stop|status`
(site on http://localhost:5373, backend on 127.0.0.1:3303).

## Traps

- Only `backend/src/config.rs` reads the environment; clippy bans `std::env::var` elsewhere.
- Backend tests are one binary: each journey is a module of `backend/tests/journeys/main.rs`,
  never a new file directly in `backend/tests/` (`scripts/check-tests.py`).
- Ports 3303 (backend) and 5373 (frontend) are Ukraine's; Lantern uses 32xx, Legal 34xx.
- colossus-core (`colossus-auth`, `colossus-config`, `@colossus/web`) is a private repo, pinned
  by commit. Adding it needs the read-only deploy key in CI and the Dockerfiles (see the comments
  in both Dockerfiles). Never edit it under `~/.cargo` or `node_modules/`.
