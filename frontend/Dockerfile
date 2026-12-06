# The Living Ledger frontend — two-stage build, colossus-lantern's pattern.
#
# Stage 1 runs `npm ci` and `npm run build` (tsc --noEmit, vite build).
# Stage 2 serves dist/ with nginx as 1001:1001 on a read-only root. config.js is written at
# startup by docker-entrypoint.sh, or mounted read-only by Ansible, so one image serves
# every environment.
#
# When package.json names @colossus/web (a private repo), add Lantern's ssh steps here:
# the pinned github.com host key and `RUN --mount=type=ssh npm ci`.

# ── Stage 1: build ────────────────────────────────────────────────────────────
FROM docker.io/library/node:24.22.1-bookworm-slim AS builder

WORKDIR /build

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ── Stage 2: runtime (nginx) ──────────────────────────────────────────────────
FROM docker.io/library/nginx:1.30.6

ARG APP_VERSION=0.0.0
ENV COLOSSUS_DEFAULT_VERSION=${APP_VERSION}

COPY --from=builder /build/dist /usr/share/nginx/html
COPY nginx.main.conf /etc/nginx/nginx.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY docker-entrypoint.sh /docker-entrypoint.sh

# The entrypoint may rewrite config.js when the root is writable (local runs).
RUN chmod 0755 /docker-entrypoint.sh \
    && chown 1001:1001 /usr/share/nginx/html/config.js

USER 1001:1001

EXPOSE 5373

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:5373/ || exit 1

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
