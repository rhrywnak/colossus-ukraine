//! The two health routes: `/health` for the container's own check and Ansible's deploy check,
//! `/api/health` for the page, which shows the release it is talking to.

use axum::Json;
use axum::extract::State;
use serde::Serialize;

use crate::config::Config;

/// `GET /health`: answers 200 with `ok` while the process can serve requests.
pub(crate) async fn liveness() -> &'static str {
    "ok"
}

/// The body of `GET /api/health`.
#[derive(Serialize)]
pub(crate) struct Health {
    status: &'static str,
    version: &'static str,
    commit: &'static str,
}

/// `GET /api/health`: the release and commit this backend runs.
///
/// ## Rust Learning: extractors
///
/// `State(config): State<Config>` is a pattern in the argument list. Axum sees the type
/// `State<Config>`, fetches the router's state, and the pattern unwraps it into `config`.
pub(crate) async fn status(State(config): State<Config>) -> Json<Health> {
    Json(Health {
        status: "ok",
        version: config.version(),
        commit: config.commit(),
    })
}
