# The Living Ledger backend — two-stage build, colossus-lantern's pattern.
#
# Stage 1 compiles the binary with the toolchain pinned in rust-toolchain.toml.
# Stage 2 is a plain Ubuntu with the binary only, running as 1001:1001. Builder and runtime
# share Ubuntu 24.04 so glibc matches.
#
# When Cargo.toml names a colossus-core crate (a private repo), add Lantern's ssh steps here:
# the pinned github.com host key and `RUN --mount=type=ssh cargo fetch --locked`.

# ── Stage 1: build ────────────────────────────────────────────────────────────
FROM docker.io/library/ubuntu:24.04 AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
        build-essential \
        ca-certificates \
        curl \
        pkg-config \
    && rm -rf /var/lib/apt/lists/*

RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | \
    sh -s -- -y --profile minimal --default-toolchain 1.100.1
ENV PATH="/root/.cargo/bin:${PATH}"

WORKDIR /build

# Dependencies first, against placeholder sources, so this layer is reused until
# Cargo.toml or Cargo.lock change.
COPY Cargo.toml Cargo.lock rust-toolchain.toml clippy.toml ./
RUN mkdir src \
    && echo 'fn main() {}' > src/main.rs \
    && echo '//! placeholder' > src/lib.rs
RUN cargo fetch --locked

# Everything is fetched; no later step may touch the network.
ENV CARGO_NET_OFFLINE=true
RUN cargo build --release --locked

RUN rm -rf src
COPY src/ src/
RUN touch src/main.rs src/lib.rs

# The commit is compiled in (option_env! in src/config.rs).
ARG GIT_COMMIT=unknown
ENV UKRAINE_GIT_COMMIT=${GIT_COMMIT}
RUN cargo build --release --locked

# ── Stage 2: runtime ──────────────────────────────────────────────────────────
FROM docker.io/library/ubuntu:24.04

# curl is used by HEALTHCHECK only.
RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
    && rm -rf /var/lib/apt/lists/*

RUN groupadd --gid 1001 ukraine \
    && useradd --uid 1001 --gid 1001 --no-create-home --shell /usr/sbin/nologin ukraine

COPY --from=builder /build/target/release/colossus-ukraine-backend /usr/local/bin/colossus-ukraine-backend

USER 1001:1001

# Inside a container the server must listen on every interface.
ENV UKRAINE_BIND_ADDR=0.0.0.0:3303
EXPOSE 3303

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3303/health || exit 1

CMD ["colossus-ukraine-backend"]
