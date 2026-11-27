#!/usr/bin/env bash
# Create the private Compose environment for a first Al jwharah deployment.
set -euo pipefail

root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)
cd -- "$root"
if [[ -e .env || -L .env ]]; then
  printf '%s\n' 'Existing .env left unchanged.' >&2
  exit 1
fi
db_password=$(openssl rand -hex 16)
app_password=$(openssl rand -hex 16)
auth_secret=$(openssl rand -hex 32)
encryption_key=$(openssl rand -hex 32)
screen_secret=$(openssl rand -hex 32)
supervisor_token=$(openssl rand -hex 32)
umask 077
set -o noclobber
cat > .env <<ENV
NODE_ENV=production
RAKAZO_HOST=aljwharah.ai
RAKAZO_WEB_BIND=127.0.0.1
BETTER_AUTH_URL=https://aljwharah.ai
WEB_ORIGIN=https://aljwharah.ai
API_URL=https://aljwharah.ai
SIGNUPS_ENABLED=false
CLIENT_IP_HEADER=cf-connecting-ip
POSTGRES_PASSWORD=$db_password
POSTGRES_APP_PASSWORD=$app_password
BETTER_AUTH_SECRET=$auth_secret
ENCRYPTION_KEY=$encryption_key
SCREEN_PROXY_SECRET=$screen_secret
SANDBOX_SUPERVISOR_TOKEN=$supervisor_token
ENV
printf '%s\n' 'Created .env with public registration disabled.'
