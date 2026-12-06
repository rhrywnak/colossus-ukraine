//! The Living Ledger backend: settings, routes and the router that joins them.
//!
//! `main.rs` reads the settings, builds the router and serves it. Tests build the same router
//! with settings of their own, so they exercise exactly what production serves.

pub mod config;
mod health;

use axum::Router;
use axum::routing::get;

use crate::config::Config;

/// Builds the application's router.
///
/// ## Rust Learning: `with_state`
///
/// Axum hands shared values to handlers through "state". Here the state is the whole
/// [`Config`]; a handler asks for it with the `State<Config>` extractor. `Config` is `Clone`,
/// and axum clones it per request, which is cheap for a few strings.
pub fn router(config: Config) -> Router {
    Router::new()
        .route("/health", get(health::liveness))
        .route("/api/health", get(health::status))
        .with_state(config)
}
