//! Settings, read once at start. Only this module reads the environment (`clippy.toml` bans
//! `std::env::var` everywhere else).
//!
//! ## Rust Learning: reading settings through a function
//!
//! [`Config::from_lookup`] takes "a function from a setting's name to its value" instead of
//! reading the environment itself. Production passes `std::env::var`; tests pass a closure over
//! a small map. The same code is tested that production runs, without touching the real
//! environment. colossus-core's `colossus-config` crate works the same way and replaces this
//! module when the settings grow.

use std::net::SocketAddr;

/// The address the server listens on when `UKRAINE_BIND_ADDR` is not set.
const DEFAULT_BIND: &str = "127.0.0.1:3303";

/// The backend's settings.
#[derive(Clone, Debug)]
pub struct Config {
    bind_addr: SocketAddr,
    version: &'static str,
    commit: &'static str,
}

/// A setting that is present but cannot be used. The message names the setting.
#[derive(Debug, thiserror::Error)]
pub enum ConfigError {
    /// `UKRAINE_BIND_ADDR` is not an address such as `0.0.0.0:3303`.
    #[error("UKRAINE_BIND_ADDR is '{value}', which is not an address such as 0.0.0.0:3303")]
    BindAddr {
        /// The value as it was set.
        value: String,
    },
}

impl Config {
    /// Reads the settings from the process environment.
    ///
    /// # Errors
    /// A setting that is present but cannot be used, named in the error.
    #[expect(
        clippy::disallowed_methods,
        reason = "config.rs is the one reader of the environment"
    )]
    pub fn from_env() -> Result<Self, ConfigError> {
        Self::from_lookup(|name| std::env::var(name).ok())
    }

    /// Reads the settings from `lookup`, which maps a setting's name to its value.
    ///
    /// # Errors
    /// A setting that is present but cannot be used, named in the error.
    pub fn from_lookup(lookup: impl Fn(&str) -> Option<String>) -> Result<Self, ConfigError> {
        let raw = lookup("UKRAINE_BIND_ADDR")
            .map(|value| value.trim().to_owned())
            .filter(|value| !value.is_empty())
            .unwrap_or_else(|| DEFAULT_BIND.to_owned());
        let bind_addr = raw
            .parse()
            .map_err(|_| ConfigError::BindAddr { value: raw })?;
        Ok(Self {
            bind_addr,
            version: env!("CARGO_PKG_VERSION"),
            // The image build sets UKRAINE_GIT_COMMIT; a local build has none.
            commit: option_env!("UKRAINE_GIT_COMMIT").unwrap_or("unknown"),
        })
    }

    /// The address the server listens on.
    #[must_use]
    pub fn bind_addr(&self) -> SocketAddr {
        self.bind_addr
    }

    /// The release, from `Cargo.toml`.
    #[must_use]
    pub fn version(&self) -> &'static str {
        self.version
    }

    /// The git commit the binary was built from, or `unknown`.
    #[must_use]
    pub fn commit(&self) -> &'static str {
        self.commit
    }
}
