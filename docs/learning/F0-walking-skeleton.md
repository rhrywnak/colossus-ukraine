# F0 — the walking skeleton

## Why a skeleton first

A "walking skeleton" is the thinnest version of the whole system that runs end to end: a
backend route, a page that calls it, the build, the tests and CI. Every later feature adds flesh
to bones that already work, so a broken build or deploy shows up on day one, not at the end.

## `backend/src/config.rs` — settings through a function

`Config::from_lookup` takes `impl Fn(&str) -> Option<String>`: any function or closure that maps
a setting's name to its value. `from_env` passes `std::env::var`; the tests pass `|_| None`. This
is dependency injection without a framework. `impl Fn(...)` means "some type that can be called
like this"; the compiler generates one copy of the function per caller's type (monomorphisation),
so it costs nothing at run time.

`ConfigError` uses `thiserror`: `#[error("...")]` writes the `Display` text, so the error prints
as a sentence that names the setting.

## `backend/src/lib.rs` — library plus binary

The crate is a library (`lib.rs`) with a small binary (`main.rs`) on top. Tests use the library
directly: `router(config)` builds the same router production serves, and
`tower::ServiceExt::oneshot` sends it one request without opening a port.

## `backend/src/health.rs` — extractors

An axum handler is an `async fn` whose arguments are "extractors". `State(config): State<Config>`
asks axum for the router's state; the pattern in the argument unwraps it. Returning
`Json<Health>` serialises the struct with `serde`.

## `backend/src/main.rs` — no panics

`main` returns `ExitCode`. Errors travel up as `Result<_, String>` and are logged once, at the
top. `#[tokio::main]` turns `async fn main` into a normal `main` that starts the async runtime.

## `frontend/src/api/health.ts` — checking at the edge

`fetchHealth` treats the response body as `unknown` and checks each field before it becomes a
typed `Health`. TypeScript's types vanish at run time; this check is what keeps a changed backend
from showing `undefined` on the page.

## `frontend/src/pages/BackendStatus.tsx` — one state, three cases

The component's state is a union: loading, ready or failed. The `switch` handles all three, and
TypeScript's strict mode flags a missing case. The loader is a parameter (`load`), so the test
passes a fake instead of mocking `fetch`.
