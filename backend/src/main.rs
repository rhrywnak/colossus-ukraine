//! The backend's entry: read the settings, then serve until Ctrl-C or SIGTERM.

use std::process::ExitCode;

use colossus_ukraine_backend::config::Config;
use colossus_ukraine_backend::router;
use tracing_subscriber::EnvFilter;

/// ## Rust Learning: `main` returns an `ExitCode`
///
/// A failure is logged with its reason and the process exits non-zero, so systemd and the
/// container runtime see it. There is no `unwrap()`: a panic would print a backtrace instead of
/// a sentence an operator can act on.
#[tokio::main]
async fn main() -> ExitCode {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();
    match serve().await {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            tracing::error!(error, "the server stopped");
            ExitCode::FAILURE
        }
    }
}

async fn serve() -> Result<(), String> {
    let config = Config::from_env().map_err(|e| e.to_string())?;
    let bind = config.bind_addr();
    let listener = tokio::net::TcpListener::bind(bind)
        .await
        .map_err(|e| format!("cannot listen on {bind}: {e}"))?;
    tracing::info!(%bind, version = config.version(), "listening");
    axum::serve(listener, router(config))
        .with_graceful_shutdown(stopped())
        .await
        .map_err(|e| e.to_string())
}

/// Resolves on Ctrl-C or SIGTERM (the container stopping).
async fn stopped() {
    let interrupt = tokio::signal::ctrl_c();
    let mut term = match tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()) {
        Ok(term) => term,
        Err(error) => {
            tracing::warn!(%error, "SIGTERM cannot be watched; only Ctrl-C stops the server");
            if let Err(error) = interrupt.await {
                tracing::warn!(%error, "Ctrl-C cannot be watched either");
            }
            return;
        }
    };
    tokio::select! {
        _ = interrupt => {}
        _ = term.recv() => {}
    }
}
