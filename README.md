# colossus-ukraine — The Living Ledger

A public record of what Russia's war is doing to Ukrainian civilians, set beside the record of
those who deny Ukraine the means to defend itself. Part of the Colossus family.

## Layout

```
backend/    Rust service (axum) on port 3303: /health, /api/health
frontend/   React app (Vite, TypeScript, Tailwind) on port 5373; nginx proxies /api to the backend
content/    sourced facts, reviewed in Git, loaded by the backend (from the first feature)
docs/       FEATURES.md, PROGRESS.md, learning/ (Rust and React teaching notes)
scripts/    dev-local.sh, check-size.py, check-tests.py, bump-version.sh
```

## Run it on the Mac

```bash
./scripts/dev-local.sh start     # then open http://localhost:5373
./scripts/dev-local.sh stop
```

Needs Rust (rustup installs the pinned 1.100.1 on first use) and Node 24.

## Checks

See `CLAUDE.md`, "Commands". CI runs the same on every push.

## Deploy

DEV only, through colossus-ansible and Semaphore, as colossus-lantern does. Images are built on
build1 and pushed to `ghcr.io/rhrywnak/colossus-ukraine-{backend,frontend}`. Nothing here touches
PROD. The public site, when it comes, is a static copy on Cloudflare; the homelab is never public.

## Licence

Licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT) at your option.
