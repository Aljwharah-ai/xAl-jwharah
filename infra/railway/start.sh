#!/usr/bin/env bash
set -euo pipefail
umask 077

if [[ $(id -u) == 0 ]]; then
  install -d -m 750 -o node -g node /data
  exec gosu node "$0" "$@"
fi

# Set DATABASE_MIGRATION_URL to the owner and DATABASE_URL to a runtime login to
# enforce row-level security; with one URL the app runs as the owner and warns.
# Migrate, then start over without the owner login: unset alone would leave it in this
# shell's original environment, which any process running as node can read from /proc.
if [[ "${1:-}" != serve ]]; then
  pnpm --filter @rakazo/api db:deploy
  exec env -u DATABASE_MIGRATION_URL bash "$0" serve "${2:-railway}"
fi

# Railway computers run in a separate environment. An operator can explicitly start a
# login-only preview with SANDBOX_PROVIDER=none, without granting a workspace API token.
# Other providers (including Render's choices) keep their own setup.
if [[ "${2:-railway}" == railway ]]; then
  export SANDBOX_PROVIDER="${SANDBOX_PROVIDER:-railway}"
  if [[ "$SANDBOX_PROVIDER" == railway ]]; then
    # shellcheck source=infra/railway/sandbox-auth.sh
    source infra/railway/sandbox-auth.sh
    configure_railway_sandbox_auth
  fi
fi
pnpm --filter @rakazo/api exec node dist/cli/bootstrap-owner.js
unset OWNER_PASSWORD
# Personal template: registration stays closed unless the operator explicitly allows
# exact email addresses and configures verification mail. Bootstrap never opens signup.
if [[ "${2:-railway}" == railway ]]; then
  SIGNUPS_ENABLED="$(node infra/railway/signup-policy.mjs)"
else
  SIGNUPS_ENABLED=false
fi
export SIGNUPS_ENABLED

# All processes share one volume; a failed process restarts the whole service.
trap 'kill $(jobs -pr) 2>/dev/null || true; wait || true' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
# The API is reached only through the web preview proxy on loopback. Railway's edge names the
# client in X-Real-IP, which that proxy passes on unchanged.
# Server installs encrypt content at rest unless the operator sets CONTENT_ENCRYPTION=off.
export CONTENT_ENCRYPTION="${CONTENT_ENCRYPTION:-on}"
export TRUSTED_PROXIES="${TRUSTED_PROXIES:-127.0.0.1}"
export CLIENT_IP_HEADER="${CLIENT_IP_HEADER:-x-real-ip}"
pnpm --filter @rakazo/api start &
pnpm --filter @rakazo/worker start &
(
  node --input-type=module -e '
  for (let attempt = 0; attempt < 60; attempt++) {
    const ready = await fetch("http://127.0.0.1:3100/ready", { signal: AbortSignal.timeout(2000) }).then(r => r.ok).catch(() => false);
    if (ready) process.exit(0);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error("API did not become ready");
'
  exec env -u RAILWAY_API_TOKEN -u RAKAZO_RAILWAY_SANDBOX_TOKEN -u DATABASE_URL -u ENCRYPTION_KEY -u ENCRYPTION_MASTER_KEYS -u OBJECT_STORAGE_SECRET_ACCESS_KEY -u OBJECT_STORAGE_CERTIFICATE -u BETTER_AUTH_SECRET \
    -u BOAT_API_KEY -u E2B_API_KEY -u DAYTONA_API_KEY \
    pnpm --filter @rakazo/web preview --host 0.0.0.0 --port 5173
) &
wait -n
exit 1
