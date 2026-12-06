---
paths:
  - "backend/src/**"
  - "backend/tests/**"
---

# Backend code (standard §2; read the full section for anything you touch)

- Identifiers and values with an invariant are newtypes with a fallible constructor. Input is
  parsed once, at the edge.
- One `thiserror` error per module boundary. Errors map to HTTP in one place. No
  `unwrap_or_default()` on a value that should exist.
- Handlers are thin: extract, call one service method, map the result.
- Every outbound call has a timeout. Blocking work (large file reads) goes in
  `spawn_blocking`. Every spawned task is joined or tracked.
- `tracing` with structured fields (`strike`, `person`, `editor`). No secrets at `info` or above.
- `match` on your own enums lists every variant. No `_ =>`.
- No `pub` fields. Constructors and accessors only.
- Names never use `Manager`, `Service`, `Helper`, `Util`, `Data` or `Info`, and never repeat the
  module name.
- A new backend test is a module of the one test binary: a file in `backend/tests/journeys/` and a
  `mod` line in `backend/tests/journeys/main.rs`. Never a new top-level file in `backend/tests/`.
