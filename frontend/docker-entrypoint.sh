#!/bin/sh
# Runtime config injection (colossus-legal's pattern).
#
# Writes /usr/share/nginx/html/config.js, which index.html loads before the app, so
# one image serves every environment. On DEV Ansible mounts config.js read-only
# over that path; the root filesystem is read-only too. In that case the write is
# skipped and the mounted file is served as it is.

CONFIG_FILE=/usr/share/nginx/html/config.js

API_URL="${COLOSSUS_API_URL:-}"
VERSION="${COLOSSUS_VERSION:-${COLOSSUS_DEFAULT_VERSION:-unknown}}"
ENVIRONMENT="${COLOSSUS_ENVIRONMENT:-unknown}"

if [ -w "${CONFIG_FILE}" ]; then
    cat > "${CONFIG_FILE}" <<CONFIG
// Auto-generated at container startup — do not edit
window.__COLOSSUS_CONFIG__ = {
  apiUrl: "${API_URL}",
  version: "${VERSION}",
  environment: "${ENVIRONMENT}"
};
CONFIG
    echo "Runtime config written: API_URL=${API_URL:-<same-origin>}, VERSION=${VERSION}, ENVIRONMENT=${ENVIRONMENT}"
else
    echo "config.js provided by mount; not rewritten"
fi

exec "$@"
